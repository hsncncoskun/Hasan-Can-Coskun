# PROTOTYPE - NOT FOR PRODUCTION
# Resimden 3B: TRELLIS-image-large (MIT), yalnızca işlemciyle. python heykel.py <resim klasörü> <çıktı> ad ...
import sys, types, os, json, time, math, gc
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image
from transformers import Dinov2WithRegistersModel
K = os.environ['DK_TRELLIS']  # github.com/microsoft/TRELLIS içindeki trellis klasörü
W = os.environ['DK_AGIRLIK']  # model ağırlıkları
def paket(ad, yol=None, **k):
    m = types.ModuleType(ad); m.__dict__.update(k)
    if yol: m.__path__ = [yol]
    sys.modules[ad] = m; return m
# --- spconv yerine: aynı ağırlık düzeni [çıkış, kx, ky, kz, giriş]
class Veri:
    def __init__(s, features, indices, spatial_shape, batch_size, grid=None, voxel_num=None, indice_dict=None, benchmark=False):
        s._features = features; s.indices = indices; s.spatial_shape = spatial_shape; s.batch_size = batch_size; s.grid = grid; s.voxel_num = voxel_num; s.indice_dict = indice_dict if indice_dict is not None else {}; s.benchmark = benchmark; s.benchmark_record = {}; s.thrust_allocator = None; s._timer = None; s.force_algo = None; s.int8_scale = None
    @property
    def features(s): return s._features
    @features.setter
    def features(s, v): s._features = v
    def replace_feature(s, f): return Veri(f, s.indices, s.spatial_shape, s.batch_size, s.grid, s.voxel_num, s.indice_dict)
class Kon(nn.Module):
    def __init__(s, i, o, kernel_size, stride=1, dilation=1, bias=True, indice_key=None, algo=None, padding=None):
        super().__init__(); s.k = kernel_size; s.out_channels = o; s.weight = nn.Parameter(torch.zeros(o, *[kernel_size] * 3, i)); s.bias = nn.Parameter(torch.zeros(o)) if bias else None
    def forward(s, x):
        c = x.indices.long(); f = x.features; n = len(c); R = int(c[:, 1:].max()) + 3; an = (c[:, 0] * R ** 3 + (c[:, 1] + 1) * R * R + (c[:, 2] + 1) * R + c[:, 3] + 1); key = ('kom', s.k, n, int(an[0]), int(an[-1]), int(an.sum()))
        if s.k == 1: o = f @ s.weight[:, 0, 0, 0].t().to(f.dtype)
        else:
            if key not in x.indice_dict:
                t, si = torch.sort(an); L = []
                for a in range(3):
                    for b in range(3):
                        for d in range(3):
                            q = an + (a - 1) * R * R + (b - 1) * R + d - 1; p = torch.searchsorted(t, q).clamp_(max=n - 1); ok = t[p] == q; L.append((a, b, d, torch.nonzero(ok)[:, 0], si[p[ok]]))
                x.indice_dict[key] = L
            o = torch.zeros(n, s.out_channels, dtype=f.dtype)
            for a, b, d, h, kay in x.indice_dict[key]: o.index_add_(0, h, f[kay] @ s.weight[:, a, b, d].t().to(f.dtype))
        return x.replace_feature(o + s.bias.to(f.dtype) if s.bias is not None else o)
sp = paket('spconv', '/yok'); sp.pytorch = paket('spconv.pytorch', SparseConvTensor=Veri, SubMConv3d=Kon, SparseConv3d=Kon, SparseInverseConv3d=Kon, ConvAlgo=types.SimpleNamespace(Native=0, MaskImplicitGemm=1))
sys.modules['spconv'].__dict__.update(sp.pytorch.__dict__)
# --- flash_attn yerine: torch dikkat
def tek(q, k, v): return F.scaled_dot_product_attention(q.transpose(-3, -2), k.transpose(-3, -2), v.transpose(-3, -2)).transpose(-3, -2)
def vq(qkv, cu, mx):
    b = cu.long().diff()
    if len(b) == 1: q, k, v = qkv.unbind(1); return tek(q[None], k[None], v[None])[0]
    n = len(b); M = int(mx); T, _, H, C = qkv.shape; s = torch.repeat_interleave(torch.arange(n), b); p = torch.arange(T) - cu.long()[s]; o = torch.empty(T, H, C, dtype=qkv.dtype)
    sir = torch.argsort(b); 
    for g in sir.split(256):       # benzer boylar birlikte
        m = int(b[g].max()); yer = torch.full((n,), -1, dtype=torch.long); yer[g] = torch.arange(len(g)); se = yer[s] >= 0; A = torch.zeros(len(g), m, 3, H, C, dtype=qkv.dtype); A[yer[s[se]], p[se]] = qkv[se]; mk = torch.arange(m)[None] < b[g][:, None]
        q, k, v = A.unbind(2); r = F.scaled_dot_product_attention(q.transpose(1, 2), k.transpose(1, 2), v.transpose(1, 2), attn_mask=mk[:, None, None]).transpose(1, 2); o[se] = r[yer[s[se]], p[se]]
    return o
def vkv(q, kv, cq, ck, a, b): assert len(cq) == 2; k, v = kv.unbind(1); return tek(q[None], k[None], v[None])[0]
def v3(q, k, v, cq, ck, a, b): assert len(cq) == 2; return tek(q[None], k[None], v[None])[0]
paket('flash_attn', flash_attn_varlen_qkvpacked_func=vq, flash_attn_varlen_kvpacked_func=vkv, flash_attn_varlen_func=v3, flash_attn_qkvpacked_func=lambda x: tek(*x.unbind(2)), flash_attn_kvpacked_func=lambda q, kv: tek(q, *kv.unbind(2)), flash_attn_func=tek)
os.environ['ATTN_BACKEND'] = 'sdpa'; os.environ['SPARSE_ATTN_BACKEND'] = 'flash_attn'
paket('trellis', K); paket('trellis.utils', K + '/utils')
class Gauss:
    def __init__(s, **k): s.k = k
class AgCikar:
    def __init__(s, device=None, res=256, use_color=True): s.res = res; s.feats_channels = 101 if use_color else 53
    def __call__(s, x, training=False): return x
paket('trellis.representations', Gaussian=Gauss, MeshExtractResult=object, Strivec=object, Octree=object); paket('trellis.representations.mesh', SparseFeatures2Mesh=AgCikar)
import importlib
from safetensors.torch import load_file
def model(ad):
    a = json.load(open(f'{W}/ckpts/{ad}.json')); mod = {'SparseStructureDecoder': 'sparse_structure_vae', 'SparseStructureFlowModel': 'sparse_structure_flow', 'SLatFlowModel': 'structured_latent_flow', 'ElasticSLatFlowModel': 'structured_latent_flow', 'SLatMeshDecoder': 'structured_latent_vae', 'SLatGaussianDecoder': 'structured_latent_vae'}[a['name']]
    C = getattr(importlib.import_module('trellis.models.' + mod), a['name']); g = {**a['args'], 'use_fp16': False}; at = nn.init.xavier_uniform_; m = C(**g); st = load_file(f'{W}/ckpts/{ad}.safetensors'); r = m.load_state_dict(st, strict=False); assert not r.unexpected_keys, r; ek = [k for k in r.missing_keys if 'pertur' not in k and 'pos_emb' not in k]; assert not ek, ek
    yari = {k.rsplit('.', 1)[0] for k, v in st.items() if v.dtype == torch.float16}
    if 'Flow' in a['name']:
        for k, mm in m.named_modules():
            if k in yari: mm.to(torch.bfloat16)
        m.dtype = torch.bfloat16
    else: m.float()
    return m.eval()
def dino(resimler):

    m = Dinov2WithRegistersModel.from_pretrained(W + '/dino', dtype=torch.float32).eval(); o = []
    for im in resimler:
        x = torch.from_numpy(np.asarray(im).astype(np.float32) / 255).permute(2, 0, 1)[None]; x = (x - torch.tensor([.485, .456, .406])[None, :, None, None]) / torch.tensor([.229, .224, .225])[None, :, None, None]
        h = m(pixel_values=x, output_hidden_states=True).hidden_states[-1]; o.append(F.layer_norm(h, h.shape[-1:]))    # norm öncesi, yazmaçlarla: x_prenorm
    return o
def kes(yol):
    from scipy import ndimage as nd
    im = Image.open(yol)
    if im.mode == 'RGBA': a = np.asarray(im)[..., 3] / 255.; r = np.asarray(im.convert('RGB')).astype(np.float32)
    else:
        r = np.asarray(im.convert('RGB')).astype(np.float32); h, w = r.shape[:2]; ken = np.concatenate([r[:6].reshape(-1, 3), r[-6:].reshape(-1, 3), r[:, :6].reshape(-1, 3), r[:, -6:].reshape(-1, 3)]); yy, xx = np.mgrid[0:h, 0:w]
        kb = np.zeros((h, w), bool); kb[:6] = kb[-6:] = 1; kb[:, :6] = kb[:, -6:] = 1; A = np.stack([np.ones_like(xx), xx / w, yy / h, (xx / w) ** 2, (yy / h) ** 2], -1).astype(np.float32); kat = np.linalg.lstsq(A[kb], r[kb], rcond=None)[0]; f = np.abs(r - A @ kat).max(-1)   # arka plan: yumuşak geçişli düz renk
        ark = nd.binary_opening(f < 17, iterations=1); et, n = nd.label(ark); ds = set(np.unique(np.concatenate([et[0], et[-1], et[:, 0], et[:, -1]]))) - {0}; boy = nd.sum(ark, et, range(n + 1)); dis = np.isin(et, list(ds) + [i for i in range(1, n + 1) if boy[i] > 350]); a = nd.gaussian_filter((~nd.binary_dilation(dis, iterations=1)).astype(np.float32), .6)
        et, n = nd.label(a > .5); 
        if n > 1: b = nd.sum(a > .5, et, range(1, n + 1)); a = a * np.isin(et, [i + 1 for i in range(n) if b[i] > .01 * b.max()])
    y, x = np.where(a > .8); cx, cy = (x.min() + x.max()) / 2, (y.min() + y.max()) / 2; s = int(max(np.ptp(x), np.ptp(y)) * 1.2); q = Image.fromarray(np.dstack([r, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA').crop((int(cx - s // 2), int(cy - s // 2), int(cx + s // 2), int(cy + s // 2))).resize((518, 518), Image.LANCZOS); q = np.asarray(q).astype(np.float32) / 255; return Image.fromarray((q[..., :3] * q[..., 3:] * 255).astype(np.uint8))
def ornekle(m, x, kosul, adim, cfg, aralik=(.5, 1.), rt=3., T0=1.):
    t = np.linspace(1, 0, adim + 1); t = rt * t / (1 + (rt - 1) * t); bos = torch.zeros_like(kosul)
    for a, b in zip(t[:-1], t[1:]):
        tt = torch.tensor([1000 * a], dtype=torch.float32); v = m(x, tt, kosul)
        if aralik[0] <= a <= aralik[1]: v = v * (1 + cfg) + m(x, tt, bos) * (-cfg)
        x = x + v * float(b - a)
    return x
def ag(x, res=256):
    from skimage.measure import marching_cubes
    c = x.coords[:, 1:].long(); f = x.feats.float(); KO = torch.tensor([[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]]); R = res + 1
    v = (c[:, None] + KO[None]).reshape(-1, 3); id = v[:, 0] * R * R + v[:, 1] * R + v[:, 2]; say = torch.zeros(R ** 3).index_add_(0, id, torch.ones(len(id))); top = lambda q: torch.zeros(R ** 3).index_add_(0, id, q.reshape(-1))
    s = top(f[:, :8] - 1. / res); s = torch.where(say > 0, s / say.clamp(min=1), torch.ones(())); d = torch.stack([top(torch.tanh(f[:, 8:32]).reshape(-1, 8, 3)[..., i]) / say.clamp(min=1) for i in range(3)], -1).reshape(R, R, R, 3).numpy()
    V, Y, N, _ = marching_cubes(s.reshape(R, R, R).numpy(), 0.); from scipy.ndimage import map_coordinates as mc
    V = V + np.stack([mc(d[..., i], V.T, order=1) for i in range(3)], -1) * .5; return (V / res - .5).astype(np.float32), Y.astype(np.int32)
def cikis(dm, z):
    from trellis.models.structured_latent_vae.base import SparseTransformerBase as B
    h = B.forward(dm, z)
    for b in dm.upsample: h = b(h)
    return dm.out_layer(h.type(z.dtype))
if __name__ == '__main__':
    torch.set_num_threads(int(os.environ.get('IS', 4))); GIR, CIK = sys.argv[1:3]; adlar = [a for a in sys.argv[3:] if not os.path.exists(f'{CIK}/{a}.npz')]; os.makedirs(CIK, exist_ok=True); AD = int(os.environ.get('ADIM', 14)); toh = int(os.environ.get('TOHUM', 1))
    with torch.inference_mode():
        t0 = time.time(); res = [kes(f'{GIR}/{a}.png') for a in adlar]; [r.save(f'{CIK}/{a}_k.png') for a, r in zip(adlar, res)]; kos = dino(res); gc.collect(); print('gözler', round(time.time() - t0), kos[0].shape, flush=True)
        m = model('ss_flow_img_dit_L_16l8_fp16'); de = model('ss_dec_conv3d_16l8_fp16'); yer = []
        for a, k in zip(adlar, kos):
            t = time.time(); yc = f'{CIK}/{a}_c.npy'
            if os.path.exists(yc): yer.append(torch.from_numpy(np.load(yc))); continue
            torch.manual_seed(toh); z = ornekle(m, torch.randn(1, m.in_channels, *[m.resolution] * 3), k, AD, 7.5); c = torch.argwhere(de(z.float()) > 0)[:, [0, 2, 3, 4]].int(); yer.append(c); np.save(yc, c.numpy()); print(a, 'biçim', len(c), round(time.time() - t), 'sn', flush=True)
        del m, de; gc.collect(); m = model('slat_flow_img_dit_L_64l8p2_fp16'); dm = model('slat_dec_mesh_swin8_B_64l8m256c_fp16'); dg = model('slat_dec_gs_swin8_B_64l8gs32_fp16'); from trellis.modules import sparse as S; nz = json.load(open(W + '/pipeline.json'))['args']['slat_normalization']
        for a, k, c in zip(adlar, kos, yer):
            t = time.time(); torch.manual_seed(toh); z = ornekle(m, S.SparseTensor(feats=torch.randn(len(c), 8), coords=c), k, AD, 3.); z = z * torch.tensor(nz['std'])[None] + torch.tensor(nz['mean'])[None]; t1 = time.time(); z = S.SparseTensor(feats=z.feats.clone(), coords=c); g = dg(z)[0]; t2 = time.time(); z = S.SparseTensor(feats=z.feats.clone(), coords=c); V, Y = ag(cikis(dm, z))
            np.savez_compressed(f'{CIK}/.{a}.npz', v=V, f=Y, gx=g._xyz.numpy().astype(np.float32) - .5, gc=(g._features_dc[:, 0] * .28209479 + .5).clamp(0, 1).numpy().astype(np.float32), go=torch.sigmoid(g._opacity[:, 0] + math.log(.1 / .9)).numpy().astype(np.float32)); os.replace(f'{CIK}/.{a}.npz', f'{CIK}/{a}.npz'); print(a, 'heykel', len(V), len(Y), 'süre', round(t1 - t), round(t2 - t1), round(time.time() - t2), flush=True)
    print('HEYKELLER BITTI')
