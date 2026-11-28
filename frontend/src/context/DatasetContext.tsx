import React, { createContext, useContext, useState, useEffect } from 'react';
import { DatasetMeta } from '../types';
import { api } from '../services/api';

interface DatasetContextType {
  datasets: DatasetMeta[];
  activeDatasetId: string | null;
  setActiveDatasetId: (id: string) => void;
  activeDataset: DatasetMeta | null;
  viewVersion: 'raw' | 'current';
  setViewVersion: (v: 'raw' | 'current') => void;
  refreshDatasets: () => Promise<void>;
  loading: boolean;
}

const DatasetContext = createContext<DatasetContextType | undefined>(undefined);

export const DatasetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [datasets, setDatasets] = useState<DatasetMeta[]>([]);
  const [activeDatasetId, setActiveDatasetId] = useState<string | null>(null);
  const [viewVersion, setViewVersion] = useState<'raw' | 'current'>('current');
  const [loading, setLoading] = useState<boolean>(true);

  const refreshDatasets = async () => {
    try {
      setLoading(true);
      const list = await api.getDatasets();
      setDatasets(list);
      if (list.length > 0 && !activeDatasetId) {
        setActiveDatasetId(list[0].dataset_id);
      }
    } catch (err) {
      console.error('Error fetching datasets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshDatasets();
  }, []);

  const activeDataset = datasets.find(d => d.dataset_id === activeDatasetId) || (datasets.length > 0 ? datasets[0] : null);

  return (
    <DatasetContext.Provider value={{
      datasets,
      activeDatasetId: activeDataset ? activeDataset.dataset_id : null,
      setActiveDatasetId,
      activeDataset,
      viewVersion,
      setViewVersion,
      refreshDatasets,
      loading
    }}>
      {children}
    </DatasetContext.Provider>
  );
};

export const useDataset = () => {
  const ctx = useContext(DatasetContext);
  if (!ctx) throw new Error('useDataset must be used within DatasetProvider');
  return ctx;
};
