
import React from 'react';
import { Task, Status, Priority } from '../types';
import { PRIORITY_COLORS, STATUS_COLORS, PRIORITY_BORDER_COLORS } from '../constants';
import { EditIcon, DeleteIcon } from './Icons';

interface TaskItemProps {
  task: Task;
  onUpdate: (task: Task) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onUpdate, onDelete, onEdit }) => {
  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate({ ...task, status: e.target.checked ? Status.Done : Status.ToDo });
  };

  return (
    <div className={`bg-gray-800 p-4 rounded-lg shadow-md border-l-4 ${PRIORITY_BORDER_COLORS[task.priority]} flex flex-col justify-between`}>
      <div>
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-bold text-white break-all">{task.name}</h3>
          <div className="flex items-center space-x-2">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${PRIORITY_COLORS[task.priority]}`}>{task.priority}</span>
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${STATUS_COLORS[task.status]}`}>{task.status}</span>
          </div>
        </div>
        <p className="text-gray-400 mt-2 break-words">{task.description}</p>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center space-x-2 text-sm text-gray-300">
                <input
                    type="checkbox"
                    checked={task.status === Status.Done}
                    onChange={handleStatusChange}
                    className="h-5 w-5 rounded bg-gray-700 border-gray-600 text-zanvexis-primary focus:ring-zanvexis-secondary"
                />
                <label>Marcar como concluída</label>
            </div>
            <div className="flex items-center text-sm text-gray-400">
                <p>Vencimento: {new Date(task.dueDate).toLocaleDateString()}</p>
                {task.assignedTo && <p className="ml-4">| Atribuído a: <span className="font-semibold text-gray-200">{task.assignedTo}</span></p>}
            </div>
            <div className="flex space-x-2">
                <button onClick={() => onEdit(task)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full transition"><EditIcon /></button>
                <button onClick={() => onDelete(task.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-gray-700 rounded-full transition"><DeleteIcon /></button>
            </div>
        </div>
      </div>
    </div>
  );
};
