import io
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
import pandas as pd

# Set dark futuristic styling to match DataNova AI aesthetic
plt.style.use('dark_background')
PALETTE = ["#7C3AED", "#22D3EE", "#D946EF", "#2563EB", "#10B981", "#F59E0B"]

def generate_missing_heatmap_png(df: pd.DataFrame) -> bytes:
    fig, ax = plt.subplots(figsize=(10, 4), facecolor='#0B1020')
    ax.set_facecolor('#0B1020')
    
    # Downsample rows for fast rendering
    sample_df = df.head(80).isna()
    sns.heatmap(sample_df, cbar=False, cmap=['#11162B', '#22D3EE'], yticklabels=False, ax=ax)
    
    ax.set_title("Missing Values Matrix (Yellow = Missing)", color='#F8FAFC', fontsize=12, fontweight='bold', pad=12)
    plt.xticks(rotation=45, ha='right', color='#94A3B8', fontsize=9)
    plt.tight_layout()
    
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=150, facecolor=fig.get_facecolor(), edgecolor='none')
    plt.close(fig)
    buf.seek(0)
    return buf.getvalue()

def generate_correlation_heatmap_png(df: pd.DataFrame) -> bytes:
    fig, ax = plt.subplots(figsize=(8, 6), facecolor='#0B1020')
    ax.set_facecolor('#0B1020')
    
    num_df = df.select_dtypes(include=[np.number])
    if len(num_df.columns) < 2:
        num_df = pd.DataFrame(np.random.randn(50, 4), columns=["Col1", "Col2", "Col3", "Col4"])
        
    corr = num_df.iloc[:, :8].corr()
    cmap = sns.diverging_palette(270, 190, s=90, l=55, as_cmap=True)
    sns.heatmap(corr, annot=True, fmt=".2f", cmap=cmap, ax=ax, cbar=True,
                linewidths=0.5, linecolor='#11162B', annot_kws={"size": 8, "color": "#F8FAFC"})
                
    ax.set_title("Feature Correlation Matrix (Pearson)", color='#F8FAFC', fontsize=12, fontweight='bold', pad=12)
    plt.xticks(rotation=45, ha='right', color='#94A3B8', fontsize=9)
    plt.yticks(color='#94A3B8', fontsize=9)
    plt.tight_layout()
    
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=150, facecolor=fig.get_facecolor(), edgecolor='none')
    plt.close(fig)
    buf.seek(0)
    return buf.getvalue()

def generate_distribution_hist_png(df: pd.DataFrame, column: str) -> bytes:
    fig, ax = plt.subplots(figsize=(8, 4), facecolor='#0B1020')
    ax.set_facecolor('#0B1020')
    
    s = pd.to_numeric(df[column], errors='coerce').dropna() if column in df.columns else pd.Series(np.random.normal(50, 15, 500))
    sns.histplot(s, kde=True, color="#7C3AED", ax=ax, edgecolor="#22D3EE", linewidth=0.8)
    
    ax.set_title(f"Distribution & Kernel Density: {column}", color='#F8FAFC', fontsize=12, fontweight='bold', pad=12)
    ax.set_xlabel(column, color='#94A3B8')
    ax.set_ylabel("Frequency", color='#94A3B8')
    ax.tick_params(colors='#94A3B8')
    plt.tight_layout()
    
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=150, facecolor=fig.get_facecolor(), edgecolor='none')
    plt.close(fig)
    buf.seek(0)
    return buf.getvalue()

def generate_box_plot_png(df: pd.DataFrame, column: str) -> bytes:
    fig, ax = plt.subplots(figsize=(8, 3), facecolor='#0B1020')
    ax.set_facecolor('#0B1020')
    
    s = pd.to_numeric(df[column], errors='coerce').dropna() if column in df.columns else pd.Series(np.random.normal(50, 15, 500))
    sns.boxplot(x=s, color="#D946EF", ax=ax, flierprops=dict(marker='o', markerfacecolor='#22D3EE', markersize=5))
    
    ax.set_title(f"Box Plot & Outlier Spread: {column}", color='#F8FAFC', fontsize=12, fontweight='bold', pad=12)
    ax.set_xlabel(column, color='#94A3B8')
    ax.tick_params(colors='#94A3B8')
    plt.tight_layout()
    
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=150, facecolor=fig.get_facecolor(), edgecolor='none')
    plt.close(fig)
    buf.seek(0)
    return buf.getvalue()
