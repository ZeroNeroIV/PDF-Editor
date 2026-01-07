import { create } from 'zustand';

interface PdfState {
    // State variables
    scale: number;
    pageNumber: number;
    numPages: number;

    // Actions
    setScale: (scale: number) => void;
    setPageNumber: (pageNumber: number) => void;
    setNumPages: (numPages: number) => void;

    // Helper Actions
    zoomIn: () => void;
    zoomOut: () => void;
    nextPage: () => void;
    prevPage: () => void;
}

export const usePdfStore = create<PdfState>((set) => ({
    scale: 1.0,
    pageNumber: 1,
    numPages: 0,

    setScale: (scale) => set({ scale }),
    setPageNumber: (pageNumber) => set({ pageNumber }),
    setNumPages: (numPages) => set({ numPages }),

    zoomIn: () => set((state) => ({
        scale: Math.min(state.scale + 0.1, 3.0)
    })),

    zoomOut: () => set((state) => ({
        scale: Math.max(state.scale - 0.1, 0.5)
    })),

    nextPage: () => set((state) => ({
        pageNumber: Math.min(state.pageNumber + 1, state.numPages)
    })),

    prevPage: () => set((state) => ({
        pageNumber: Math.max(state.pageNumber - 1, 1)
    })),
}));