// src/store/usePriorityStore.js

import { create } from 'zustand';

// Datos iniciales
const initialPriorities = [
  { id: 'doc-1', name: 'Contrato de Cliente A', priority: 1 },
  { id: 'doc-2', name: 'Informe Mensual', priority: 2 },
  { id: 'doc-3', name: 'Revisión de Producto B', priority: 3 },
  { id: 'doc-4', name: 'Plan de Marketing Q4', priority: 4 },
];

// Cargar el estado desde localStorage para persistencia
const getInitialState = () => {
  try {
    const savedState = localStorage.getItem('documentPriorities');
    if (savedState) {
      return JSON.parse(savedState);
    }
  } catch (e) {
    console.error("Error al cargar el estado de localStorage", e);
  }
  return initialPriorities;
};

// Crear el store
export const usePriorityStore = create((set, get) => ({
  // Estado que se muestra en la UI (puede ser diferente al original)
  priorities: getInitialState(), 
  // Estado original guardado (para reversión y comparación)
  originalPriorities: getInitialState(), 

  /**
   * Acción que reordena los elementos en la UI (por Drag & Drop).
   * No guarda en persistencia.
   * @param {Array<Object>} newOrder - El nuevo array de ítems reordenado.
   */
  reorderPriorities: (newOrder) => set(() => ({
    // Actualizar la prioridad visible en la UI
    priorities: newOrder.map((item, index) => ({
      ...item,
      priority: index + 1, // La prioridad es la posición en el array + 1
    })),
  })),

  /**
   * Acción para guardar el nuevo orden de forma persistente.
   * Valida si hubo cambios antes de guardar.
   */
  savePriorities: () => {
    const newPriorities = get().priorities;
    
    // 1. Validar posiciones antes de guardar
    const originalIds = get().originalPriorities.map(p => p.id).join(',');
    const newIds = newPriorities.map(p => p.id).join(',');
    
    // Prevenir ordenamiento duplicado (si el orden no ha cambiado)
    if (originalIds === newIds) {
      alert('⚠️ El orden actual es idéntico al orden guardado. No hay cambios que guardar.');
      return false; 
    }

    // 2. Persistencia: Guardar en localStorage
    localStorage.setItem('documentPriorities', JSON.stringify(newPriorities));

    // 3. Actualizar el estado original guardado en el store
    set({
      originalPriorities: newPriorities,
    });
    
    alert('✅ Nuevo orden guardado con éxito!');
    return true;
  },
}));