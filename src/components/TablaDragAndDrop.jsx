import React, { useMemo } from 'react';
import { usePriorityStore } from '../store/usePriorityStore';
import { 
  DndContext, 
  closestCenter, 
  PointerSensor, 
  useSensor, 
  useSensors 
} from '@dnd-kit/core';
import { 
  SortableContext, 
  useSortable, 
  verticalListSortingStrategy, 
  arrayMove 
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SortableRow = ({ item, columns, hasChanged }) => {
  const { 
    attributes, 
    listeners, 
    setNodeRef, 
    transform, 
    transition, 
    isDragging 
  } = useSortable({ id: item.id });

  // Estilo para la animación suave (movimiento)
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    // Asegura que el elemento arrastrado esté por encima de los demás
    zIndex: isDragging ? 10 : 0, 
    boxShadow: isDragging ? '0 8px 16px rgba(0,0,0,0.2)' : 'none',
  };
  
  // Estilos de Tailwind para la fila
  const baseClasses = 'bg-white border-b transition-colors duration-200';
  // Estilo para indicar que esta fila está en una nueva posición
  const changeStyle = hasChanged ? 'bg-indigo-50/50 hover:bg-indigo-100' : 'hover:bg-gray-50';

  return (
    <tr 
      ref={setNodeRef} 
      style={style} 
      className={`${baseClasses} ${changeStyle} ${isDragging ? 'opacity-80' : ''}`}
    >
      {/* Columna del Manejador de Arrastre */}
      <td 
        className="p-3 text-center cursor-grab w-12 text-gray-400 border-r border-gray-100"
        {...attributes}
        {...listeners}
      >
        {/* Ícono de Drag (tres líneas horizontales) */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </td>
      
      {/* Renderizar contenido de las columnas */}
      {columns.map((col, index) => (
        <td 
          key={index} 
          className="px-6 py-3 whitespace-nowrap text-sm text-gray-700"
        >
          {item[col.key]}
        </td>
      ))}
    </tr>
  );
};

// --- Componente Principal ---
export const TablaDragAndDrop = ({ columns }) => {
  const { priorities, originalPriorities, reorderPriorities, savePriorities } = usePriorityStore();
  
  // Usar PointerSensor para D&D en dispositivos táctiles y mouse
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Empieza a arrastrar después de mover 8px
      },
    })
  );

  // Determinar si hay cambios pendientes (para el botón y el feedback visual)
  const hasPendingChanges = useMemo(() => {
    // 1. Si las longitudes son diferentes (caso raro), hay cambios.
    if (priorities.length !== originalPriorities.length) return true;
    
    // 2. Comparar el orden de los IDs
    return priorities.some((item, index) => item.id !== originalPriorities[index].id);
  }, [priorities, originalPriorities]);

  // Identificar qué filas tienen una nueva posición con respecto al estado guardado
  const getChangeStatus = (itemId) => {
    const originalIndex = originalPriorities.findIndex(item => item.id === itemId);
    const newIndex = priorities.findIndex(item => item.id === itemId);
    return originalIndex !== newIndex;
  };

  // Manejador para el evento de finalización de arrastre
  const handleDragEnd = (event) => {
    const { active, over } = event;

    // Verificar si el elemento se soltó sobre un elemento diferente
    if (active.id !== over.id) {
      const oldIndex = priorities.findIndex((item) => item.id === active.id);
      const newIndex = priorities.findIndex((item) => item.id === over.id);

      // Usar arrayMove para generar el nuevo array reordenado
      const newOrder = arrayMove(priorities, oldIndex, newIndex);
      
      // Llamar a la acción de Zustand para actualizar la UI
      reorderPriorities(newOrder); 
    }
  };

  // IDs de los ítems para SortableContext
  const itemIds = priorities.map(item => item.id);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200">
      
      {/* Encabezado y Botón */}
      <div className="p-4 flex justify-between items-center border-b">
        <h2 className="text-xl font-semibold text-gray-800">📋 Lista de Prioridades</h2>
        
        <button
          onClick={savePriorities}
          disabled={!hasPendingChanges}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ease-in-out ${
            hasPendingChanges
              ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          {hasPendingChanges ? '💾 Guardar Nuevo Orden' : 'Orden Guardado'}
        </button>
      </div>

      {/* Área de la Tabla Drag & Drop */}
      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter} 
        onDragEnd={handleDragEnd}
      >
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-12 border-r border-gray-200">
                #
              </th>
              {columns.map(col => (
                <th key={col.key} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          
          <tbody className="divide-y divide-gray-100">
            <SortableContext 
              items={itemIds} 
              strategy={verticalListSortingStrategy}
            >
              {priorities.map(item => (
                <SortableRow 
                  key={item.id} 
                  item={item} 
                  columns={columns} 
                  hasChanged={getChangeStatus(item.id)}
                />
              ))}
            </SortableContext>
          </tbody>
        </table>
      </DndContext>
      
      {/* Feedback de cambios */}
      {hasPendingChanges && (
        <div className="p-4 text-sm text-indigo-700 bg-indigo-50 border-t border-indigo-200 rounded-b-xl">
          💡 **¡Cambios pendientes!** Arrastra y suelta para reordenar. Haz clic en **Guardar Nuevo Orden** para confirmar.
        </div>
      )}
    </div>
  );
};