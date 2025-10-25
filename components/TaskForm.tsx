
import React, { useState, useEffect } from 'react';
import { Task, Priority, Status } from '../types';
import { Modal } from './Modal';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Task) => void;
  taskToEdit?: Task | null;
}

const initialTaskState: Omit<Task, 'id'> = {
    name: '',
    description: '',
    priority: Priority.Medium,
    dueDate: new Date().toISOString().split('T')[0],
    assignedTo: '',
    status: Status.ToDo,
};

export const TaskForm: React.FC<TaskFormProps> = ({ isOpen, onClose, onSave, taskToEdit }) => {
  const [task, setTask] = useState<Omit<Task, 'id'>>({ ...initialTaskState });

  useEffect(() => {
    if (taskToEdit) {
      setTask(taskToEdit);
    } else {
      setTask({ ...initialTaskState });
    }
  }, [taskToEdit, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTask({ ...task, [name]: value });
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.name) {
      alert("O nome da tarefa é obrigatório.");
      return;
    }
    const taskWithId: Task = {
      ...task,
      id: taskToEdit?.id || crypto.randomUUID(),
    };
    onSave(taskWithId);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={taskToEdit ? 'Editar Tarefa' : 'Criar Nova Tarefa'}>
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300">Nome da Tarefa</label>
            <input type="text" name="name" id="name" value={task.name} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-zanvexis-secondary focus:border-zanvexis-secondary" required/>
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-300">Descrição</label>
            <textarea name="description" id="description" value={task.description} onChange={handleChange} rows={3} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-zanvexis-secondary focus:border-zanvexis-secondary"></textarea>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="priority" className="block text-sm font-medium text-gray-300">Prioridade</label>
              <select name="priority" id="priority" value={task.priority} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-zanvexis-secondary focus:border-zanvexis-secondary">
                {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="dueDate" className="block text-sm font-medium text-gray-300">Data de Vencimento</label>
              <input type="date" name="dueDate" id="dueDate" value={task.dueDate} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-zanvexis-secondary focus:border-zanvexis-secondary"/>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-300">Atribuído a (Opcional)</label>
              <input type="text" name="assignedTo" id="assignedTo" value={task.assignedTo || ''} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-zanvexis-secondary focus:border-zanvexis-secondary"/>
            </div>
             <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-300">Status</label>
              <select name="status" id="status" value={task.status} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-zanvexis-secondary focus:border-zanvexis-secondary">
                {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end space-x-3">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-zanvexis-primary text-white rounded-md hover:bg-zanvexis-secondary transition">Salvar Tarefa</button>
        </div>
      </form>
    </Modal>
  );
};
