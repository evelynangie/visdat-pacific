import pandas as pd, os
folder='data'
files=sorted(os.listdir(folder))
print('FILES:', files)
for f in files:
    path=os.path.join(folder,f)
    df=pd.read_csv(path)
    print('---', f)
    print('shape', df.shape)
    print('columns', df.columns.tolist())
    print(df.head(2).to_string(index=False))
