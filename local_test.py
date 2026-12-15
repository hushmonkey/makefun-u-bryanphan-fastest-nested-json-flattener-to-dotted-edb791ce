import os, subprocess, pathlib, sys, tempfile, time
KIT=pathlib.Path('/home/celi572/makefun-workspace/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/kit/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce-kit')
REPO=pathlib.Path('/home/celi572/makefun-workspace/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/repo')
for inp in sorted((KIT/'examples/input').glob('*.in')):
    case=inp.stem
    with tempfile.TemporaryDirectory(dir='/home/celi572/makefun-workspace') as td:
        ind=pathlib.Path(td,'in'); outd=pathlib.Path(td,'out'); ind.mkdir(); outd.mkdir()
        (ind/inp.name).write_bytes(inp.read_bytes())
        env=dict(os.environ, MAKEFUN_INPUT_DIR=str(ind), MAKEFUN_OUTPUT_DIR=str(outd))
        t=time.time(); r=subprocess.run(['node',str(REPO/'main.ts')],env=env,capture_output=True,text=True); dt=time.time()-t
        if r.returncode!=0:
            print(case,'FAIL rc',r.returncode,r.stdout,r.stderr); sys.exit(1)
        got=(outd/(case+'.out')).read_bytes(); exp=(KIT/f'examples/reference/{case}.out').read_bytes()
        print(case, 'OK' if got==exp else 'MISMATCH', f'{dt:.3f}s', len(got), len(exp))
        if got!=exp:
            print('got ',got[:2000]); print('exp ',exp[:2000]); sys.exit(1)
# timing p1 x5
inp=KIT/'examples/input/p1-practice.in'
for i in range(5):
    with tempfile.TemporaryDirectory(dir='/home/celi572/makefun-workspace') as td:
        ind=pathlib.Path(td,'in'); outd=pathlib.Path(td,'out'); ind.mkdir(); outd.mkdir()
        (ind/inp.name).write_bytes(inp.read_bytes())
        env=dict(os.environ, MAKEFUN_INPUT_DIR=str(ind), MAKEFUN_OUTPUT_DIR=str(outd))
        t=time.time(); subprocess.run(['node',str(REPO/'main.ts')],env=env,check=True); print('p1 run',i,round(time.time()-t,3))
print('ALL_OK')
