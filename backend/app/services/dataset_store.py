import os
import uuid
import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, List, Optional, Tuple
from ..utils.helpers import sanitize_json_dict

class DatasetVersion:
    def __init__(self, version_id: int, df: pd.DataFrame, description: str, operation_log: Optional[Dict] = None):
        self.version_id = version_id
        self.df = df.copy()
        self.description = description
        self.timestamp = datetime.now().isoformat()
        self.operation_log = operation_log or {}

class ManagedDataset:
    def __init__(self, dataset_id: str, name: str, original_df: pd.DataFrame, is_sample: bool = False):
        self.dataset_id = dataset_id
        self.name = name
        self.original_df = original_df.copy()
        self.is_sample = is_sample
        self.created_at = datetime.now().isoformat()
        
        # Versioning stack for undo/redo
        self.versions: List[DatasetVersion] = [
            DatasetVersion(version_id=0, df=original_df, description="Initial Raw Dataset")
        ]
        self.current_version_index = 0
        self.history_log: List[Dict] = []
        
    @property
    def current_df(self) -> pd.DataFrame:
        return self.versions[self.current_version_index].df
    
    @property
    def current_version_id(self) -> int:
        return self.versions[self.current_version_index].version_id

    def commit_version(self, new_df: pd.DataFrame, description: str, log_data: Dict) -> int:
        # Truncate redo history if branching
        if self.current_version_index < len(self.versions) - 1:
            self.versions = self.versions[:self.current_version_index + 1]
            
        new_version_id = len(self.versions)
        ver = DatasetVersion(version_id=new_version_id, df=new_df, description=description, operation_log=log_data)
        self.versions.append(ver)
        self.current_version_index += 1
        
        log_entry = {
            "operation_id": f"OP-{uuid.uuid4().hex[:8].upper()}",
            "version_id": new_version_id,
            "description": description,
            "timestamp": datetime.now().isoformat(),
            **log_data
        }
        self.history_log.append(log_entry)
        return new_version_id
        
    def undo(self) -> Optional[int]:
        if self.current_version_index > 0:
            self.current_version_index -= 1
            return self.current_version_id
        return None
        
    def redo(self) -> Optional[int]:
        if self.current_version_index < len(self.versions) - 1:
            self.current_version_index += 1
            return self.current_version_id
        return None
        
    def reset(self) -> int:
        # Reset current back to version 0
        self.current_version_index = 0
        return 0

class DatasetStore:
    def __init__(self):
        self.datasets: Dict[str, ManagedDataset] = {}
        self._load_sample_if_available()
        
    def _load_sample_if_available(self):
        raw_sample = "data/raw_retail_dataset.csv"
        if os.path.exists(raw_sample):
            try:
                df = pd.read_csv(raw_sample, low_memory=False)
                ds = ManagedDataset(
                    dataset_id="sample-retail-raw",
                    name="Indian Retail Transactions (Raw Sample)",
                    original_df=df,
                    is_sample=True
                )
                self.datasets[ds.dataset_id] = ds
            except Exception as e:
                print(f"Failed to auto-load sample dataset: {e}")

    def add_dataset(self, name: str, df: pd.DataFrame, is_sample: bool = False) -> str:
        d_id = f"ds-{uuid.uuid4().hex[:10]}"
        ds = ManagedDataset(dataset_id=d_id, name=name, original_df=df, is_sample=is_sample)
        self.datasets[d_id] = ds
        return d_id

    def get_dataset(self, dataset_id: str) -> Optional[ManagedDataset]:
        return self.datasets.get(dataset_id)
        
    def list_datasets(self) -> List[Dict]:
        results = []
        for d in self.datasets.values():
            cur = d.current_df
            results.append({
                "dataset_id": d.dataset_id,
                "name": d.name,
                "row_count": len(cur),
                "column_count": len(cur.columns),
                "current_version_id": d.current_version_id,
                "total_versions": len(d.versions),
                "is_sample": d.is_sample,
                "created_at": d.created_at,
                "has_cleaned_version": d.current_version_id > 0
            })
        return results

    def remove_dataset(self, dataset_id: str) -> bool:
        if dataset_id in self.datasets:
            del self.datasets[dataset_id]
            return True
        return False

# Global store singleton
store = DatasetStore()
