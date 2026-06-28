from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / 'data'
OUTPUT_DIR = BASE_DIR / 'preprocessed'
OUTPUT_DIR.mkdir(exist_ok=True)

files = {
    'agri': DATA_DIR / 'SPC,DF_AGRICULTURAL_PRODUCTION,1.0,filtered,2026-06-14 19-00-41.csv',
    'climate_sst': DATA_DIR / 'SPC,DF_CLIMATE_CHANGE,1.0,filtered,2026-06-14 19-00-23.csv',
    'climate_st': DATA_DIR / 'SPC,DF_CLIMATE_CHANGE,1.0,filtered,2026-06-14 19-00-29.csv',
    'climate_sea': DATA_DIR / 'SPC,DF_CLIMATE_CHANGE,1.0,filtered,2026-06-14 19-00-33.csv',
    'sdg_energy': DATA_DIR / 'SPC,DF_SDG,3.0,filtered,2026-06-14 19-00-51.csv',
    'sdg_loss': DATA_DIR / 'SPC,DF_SDG_11,3.0,filtered,2026-06-14 19-00-43.csv',
    'sdg_affected': DATA_DIR / 'SPC,DF_SDG_11,3.0,filtered,2026-06-14 19-00-47.csv',
}


def get_year_column(df: pd.DataFrame) -> str:
    for candidate in ['TIME_PERIOD', 'Time', 'time']:
        if candidate in df.columns:
            return candidate
    raise KeyError('No year column found in input data')


def clean_climate(df: pd.DataFrame, indicator_col: str, value_col: str = 'OBS_VALUE') -> pd.DataFrame:
    year_col = get_year_column(df)
    climate = df[[indicator_col, 'Climate Change Indicators', 'Pacific Island Countries and territories', year_col, value_col, 'Unit of measure']].copy()
    climate.columns = ['indicator_code', 'indicator_name', 'country', 'year', 'value', 'unit']
    climate['year'] = pd.to_numeric(climate['year'], errors='coerce').astype('Int64')
    climate['value'] = pd.to_numeric(climate['value'], errors='coerce')
    climate = climate.dropna(subset=['country', 'year'])
    climate['country'] = climate['country'].astype(str).str.strip()
    climate['indicator_name'] = climate['indicator_name'].astype(str).str.strip()
    return climate


def clean_sdg11(df: pd.DataFrame) -> pd.DataFrame:
    year_col = get_year_column(df)
    sdg11 = df[['Indicator', 'Pacific Island Countries and territories', year_col, 'OBS_VALUE', 'Unit of measure']].copy()
    sdg11.columns = ['indicator_name', 'country', 'year', 'value', 'unit']
    sdg11['year'] = pd.to_numeric(sdg11['year'], errors='coerce').astype('Int64')
    sdg11['value'] = pd.to_numeric(sdg11['value'], errors='coerce')
    sdg11 = sdg11.dropna(subset=['country', 'year'])
    sdg11['country'] = sdg11['country'].astype(str).str.strip()
    sdg11['indicator_name'] = sdg11['indicator_name'].astype(str).str.strip()
    return sdg11


def clean_agriculture(df: pd.DataFrame) -> pd.DataFrame:
    year_col = get_year_column(df)
    agri = df[['Pacific Island Countries and territories', 'Agricultural product', 'Agricultural production type', year_col, 'OBS_VALUE', 'Unit of measure']].copy()
    agri.columns = ['country', 'product', 'production_type', 'year', 'value', 'unit']
    agri['year'] = pd.to_numeric(agri['year'], errors='coerce').astype('Int64')
    agri['value'] = pd.to_numeric(agri['value'], errors='coerce')
    agri = agri.dropna(subset=['country', 'year', 'product'])
    agri['country'] = agri['country'].astype(str).str.strip()
    agri['product'] = agri['product'].astype(str).str.strip()
    agri['production_type'] = agri['production_type'].astype(str).str.strip()
    return agri


def clean_sdg_energy(df: pd.DataFrame) -> pd.DataFrame:
    year_col = get_year_column(df)
    df_clean = df[['Indicator', 'Pacific Island Countries and territories', year_col, 'OBS_VALUE', 'Unit of measure']].copy()
    df_clean.columns = ['indicator_name', 'country', 'year', 'value', 'unit']
    df_clean['year'] = pd.to_numeric(df_clean['year'], errors='coerce').astype('Int64')
    df_clean['value'] = pd.to_numeric(df_clean['value'], errors='coerce')
    df_clean = df_clean.dropna(subset=['country', 'year'])
    df_clean['country'] = df_clean['country'].astype(str).str.strip()
    df_clean['indicator_name'] = df_clean['indicator_name'].astype(str).str.strip()
    df_clean = df_clean.rename(columns={'value': 'renewable_share_pct'})
    return df_clean


def add_filter_columns(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df['country'] = df['country'].astype(str).str.title().str.strip()
    df['year'] = pd.to_numeric(df['year'], errors='coerce').astype('Int64')
    return df


def main() -> None:
    print('Input files present:')
    for key, path in files.items():
        print(f'{key}: {path.exists()}')

    climate_sst = clean_climate(pd.read_csv(files['climate_sst']), 'CLIMATE_CHANGE_INDICATORS')
    climate_st = clean_climate(pd.read_csv(files['climate_st']), 'CLIMATE_CHANGE_INDICATORS')
    climate_sea = clean_climate(pd.read_csv(files['climate_sea']), 'CLIMATE_CHANGE_INDICATORS')

    climate_sst['indicator_short'] = 'sst_anomaly'
    climate_st['indicator_short'] = 'surface_temp_anomaly'
    climate_sea['indicator_short'] = 'sea_level_anomaly'

    climate_combined = pd.concat([climate_sst, climate_st, climate_sea], ignore_index=True)
    pivot_climate = climate_combined.pivot_table(index=['country', 'year'], columns='indicator_short', values='value', aggfunc='mean').reset_index()
    pivot_climate.columns.name = None

    sdg_loss = clean_sdg11(pd.read_csv(files['sdg_loss']))
    sdg_affected = clean_sdg11(pd.read_csv(files['sdg_affected']))
    sdg_loss['indicator_short'] = 'economic_loss_usd'
    sdg_affected['indicator_short'] = 'affected_people'
    impact_combined = pd.concat([sdg_loss, sdg_affected], ignore_index=True)
    impact_pivot = impact_combined.pivot_table(index=['country', 'year'], columns='indicator_short', values='value', aggfunc='sum').reset_index()
    impact_pivot.columns.name = None

    sdg_energy = clean_sdg_energy(pd.read_csv(files['sdg_energy']))
    agri_clean = clean_agriculture(pd.read_csv(files['agri']))

    pivot_climate = add_filter_columns(pivot_climate)
    impact_pivot = add_filter_columns(impact_pivot)
    sdg_energy = add_filter_columns(sdg_energy)
    agri_clean = add_filter_columns(agri_clean)

    latest_year = int(pd.Series([
        pivot_climate['year'].dropna().max(),
        impact_pivot['year'].dropna().max(),
        sdg_energy['year'].dropna().max(),
    ]).max())

    kpis = {
        'latest_year': latest_year,
        'avg_sst_anomaly_latest': float(pivot_climate[pivot_climate['year'] == latest_year]['sst_anomaly'].mean()),
        'total_economic_loss_latest': float(impact_pivot[impact_pivot['year'] == latest_year]['economic_loss_usd'].sum(min_count=1)),
        'total_affected_people_latest': float(impact_pivot[impact_pivot['year'] == latest_year]['affected_people'].sum(min_count=1)),
    }

    ecosystem = pivot_climate.merge(impact_pivot, on=['country', 'year'], how='outer').merge(
        sdg_energy[['country', 'year', 'renewable_share_pct']], on=['country', 'year'], how='outer'
    )
    agri_summary = agri_clean.groupby(['country', 'year']).agg(
        agriculture_value_mean=('value', 'mean'),
        agriculture_value_sum=('value', 'sum'),
        agriculture_products=('product', lambda x: ', '.join(sorted(set(x.dropna())))),
    ).reset_index()
    ecosystem = ecosystem.merge(agri_summary, on=['country', 'year'], how='left')

    pivot_climate.to_csv(OUTPUT_DIR / 'climate_signals_cleaned.csv', index=False)
    impact_pivot.to_csv(OUTPUT_DIR / 'impact_cleaned.csv', index=False)
    sdg_energy.to_csv(OUTPUT_DIR / 'sdg_energy_cleaned.csv', index=False)
    agri_clean.to_csv(OUTPUT_DIR / 'agriculture_cleaned.csv', index=False)
    ecosystem.to_csv(OUTPUT_DIR / 'ecosystem_dashboard.csv', index=False)

    print('Saved files:', sorted([p.name for p in OUTPUT_DIR.glob('*')]))
    print('KPIs:', kpis)
    print('Climate shape:', pivot_climate.shape)
    print('Impact shape:', impact_pivot.shape)
    print('SDG energy shape:', sdg_energy.shape)
    print('Agriculture shape:', agri_clean.shape)
    print('Ecosystem shape:', ecosystem.shape)
    print('Countries:', ecosystem['country'].nunique())
    print('Years:', sorted(pd.to_numeric(ecosystem['year'], errors='coerce').dropna().astype(int).unique())[:10], '... total', len(sorted(pd.to_numeric(ecosystem['year'], errors='coerce').dropna().astype(int).unique())))
    print('Renewable share by year:')
    print(sdg_energy.groupby('year')['renewable_share_pct'].mean().round(3).tail(5).to_string())
    print('Top agriculture products:')
    print(agri_clean['product'].value_counts().head(8).to_string())


if __name__ == '__main__':
    main()
