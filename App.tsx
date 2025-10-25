import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Task, Priority, Status, Filters } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { TaskForm } from './components/TaskForm';
import { TaskItem } from './components/TaskItem';
import { PlusIcon } from './components/Icons';
import { UploadIcon, DownloadIcon, LinkIcon, ExportIcon } from './components/Icons';

// FIX: Adiciona a declaração de tipo para jspdf no objeto window para resolver o erro do TypeScript.
declare global {
    interface Window {
        jspdf: any;
    }
}

const downloadFile = (content: string, fileName: string, contentType: string) => {
    const a = document.createElement("a");
    const file = new Blob([content], { type: contentType });
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
};

const App: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
    const [filters, setFilters] = useState<Filters>({
        query: '',
        status: 'All',
        priority: 'All',
        assignedTo: '',
        dueDate: '',
    });

    const mergeTasks = useCallback((newTasks: Task[], source: 'link' | 'arquivo') => {
        if (window.confirm(`Encontramos tarefas compartilhadas de um ${source}. Deseja mesclá-las com sua lista atual?`)) {
            setTasks(currentTasks => {
                const existingIds = new Set(currentTasks.map(t => t.id));
                const tasksToAdd = newTasks.filter(st => !existingIds.has(st.id));
                const updatedTasks = currentTasks.map(t => {
                    const newVersion = newTasks.find(st => st.id === t.id);
                    return newVersion || t;
                });
                alert(`Tarefas mescladas! ${tasksToAdd.length} novas tarefas adicionadas.`);
                return [...updatedTasks, ...tasksToAdd];
            });
        }
    }, []);

    useEffect(() => {
        try {
            const storedTasks = localStorage.getItem('zanvexis-tasks');
            if (storedTasks) {
                setTasks(JSON.parse(storedTasks));
            }
        } catch (error) {
            console.error("Falha ao carregar tarefas do localStorage:", error);
        }
    }, []);

    useEffect(() => {
        const hash = window.location.hash;
        if (hash.startsWith('#tasks=')) {
            try {
                const base64Data = hash.substring(7);
                const decodedData = decodeURIComponent(escape(atob(base64Data)));
                const sharedTasks: Task[] = JSON.parse(decodedData);
                mergeTasks(sharedTasks, 'link');
                window.location.hash = '';
            } catch (error) {
                console.error("Falha ao processar tarefas da URL:", error);
                alert("O link de compartilhamento parece estar corrompido.");
            }
        }
    }, [mergeTasks]);

    // Save tasks to localStorage whenever they change
    useEffect(() => {
        try {
            localStorage.setItem('zanvexis-tasks', JSON.stringify(tasks));
        } catch (error) {
            console.error("Failed to save tasks to local storage:", error);
        }
    }, [tasks]);

    const handleSaveTask = (task: Task) => {
        setTasks(prevTasks => {
            const existingIndex = prevTasks.findIndex(t => t.id === task.id);
            if (existingIndex > -1) {
                const updatedTasks = [...prevTasks];
                updatedTasks[existingIndex] = task;
                return updatedTasks;
            }
            return [...prevTasks, task];
        });
        setTaskToEdit(null);
    };
    
    const handleEdit = (task: Task) => {
        setTaskToEdit(task);
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        if (window.confirm("Tem certeza que deseja excluir esta tarefa?")) {
            setTasks(tasks.filter(t => t.id !== id));
        }
    };
    
    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const filteredTasks = useMemo(() => {
        return tasks.filter(task => {
            return (
                (filters.query === '' || task.name.toLowerCase().includes(filters.query.toLowerCase()) || task.description.toLowerCase().includes(filters.query.toLowerCase())) &&
                (filters.status === 'All' || task.status === filters.status) &&
                (filters.priority === 'All' || task.priority === filters.priority) &&
                (filters.assignedTo === '' || task.assignedTo?.toLowerCase().includes(filters.assignedTo.toLowerCase())) &&
                (filters.dueDate === '' || task.dueDate === filters.dueDate)
            );
        });
    }, [tasks, filters]);

    const handleExport = (format: 'json' | 'csv' | 'pdf') => {
        if (format === 'json') {
            downloadFile(JSON.stringify(tasks, null, 2), 'zanvexis_tasks.json', 'application/json');
        } else if (format === 'csv') {
            const headers = "ID,Name,Description,Priority,Status,DueDate,AssignedTo\n";
            const csvContent = tasks.map(t => `"${t.id}","${t.name}","${t.description.replace(/"/g, '""')}","${t.priority}","${t.status}","${t.dueDate}","${t.assignedTo || ''}"`).join("\n");
            downloadFile(headers + csvContent, 'zanvexis_tasks.csv', 'text/csv');
        } else if (format === 'pdf') {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: "landscape" });
            doc.autoTable({
                head: [['Nome da Tarefa', 'Prioridade', 'Status', 'Data Venc.', 'Atribuído a']],
                body: tasks.map(t => [t.name, t.priority, t.status, new Date(t.dueDate).toLocaleDateString(), t.assignedTo || '-']),
            });
            doc.save('zanvexis_tasks.pdf');
        }
    };

    const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result as string;
                const importedTasks: Task[] = JSON.parse(text);
                mergeTasks(importedTasks, 'arquivo');
            } catch (error) {
                alert("Erro ao ler o arquivo. Certifique-se de que é um JSON válido.");
            }
        };
        reader.readAsText(file);
        event.target.value = ''; // Reset input
    };

    const generateShareLink = () => {
        try {
            const jsonString = JSON.stringify(tasks);
            const data = btoa(unescape(encodeURIComponent(jsonString)));
            const url = `${window.location.origin}${window.location.pathname}#tasks=${data}`;
            navigator.clipboard.writeText(url).then(() => {
                alert("Link de compartilhamento copiado para a área de transferência!");
            }, () => {
                alert("Não foi possível copiar o link. Por favor, copie manualmente:\n" + url);
            });
        } catch (error) {
            alert("Erro ao gerar link de compartilhamento. Tente novamente.");
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-zanvexis-dark text-zanvexis-light">
            <Header />
            <main className="flex-grow container mx-auto p-4 md:p-6">
                <div className="bg-gray-800 p-4 rounded-lg mb-6 shadow-lg border border-gray-700">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-end">
                        <input type="text" name="query" placeholder="Buscar tarefa..." value={filters.query} onChange={handleFilterChange} className="bg-gray-700 border-gray-600 rounded-md shadow-sm xl:col-span-2"/>
                        <select name="status" value={filters.status} onChange={handleFilterChange} className="bg-gray-700 border-gray-600 rounded-md shadow-sm w-full">
                            <option value="All">Todos os Status</option>
                            {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                         <select name="priority" value={filters.priority} onChange={handleFilterChange} className="bg-gray-700 border-gray-600 rounded-md shadow-sm w-full">
                            <option value="All">Todas as Prioridades</option>
                            {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                        <button onClick={() => { setTaskToEdit(null); setIsModalOpen(true); }} className="w-full flex items-center justify-center px-4 py-2 bg-zanvexis-primary text-white font-bold rounded-md hover:bg-zanvexis-secondary transition shadow-md xl:col-span-1">
                            <PlusIcon/> Criar Tarefa
                        </button>
                    </div>
                    <div className="border-t border-gray-700 mt-4 pt-4 flex flex-wrap gap-2 items-center justify-start">
                        <input type="file" id="import-file" className="hidden" accept=".json" onChange={handleImport} />
                        <label htmlFor="import-file" className="cursor-pointer px-3 py-1.5 bg-gray-600 text-sm text-white rounded-md hover:bg-gray-500 transition flex items-center gap-1.5"><UploadIcon /> Importar JSON</label>
                        
                        <div className="relative inline-block">
                             <button onClick={() => handleExport('json')} className="px-3 py-1.5 bg-gray-600 text-sm text-white rounded-l-md hover:bg-gray-500 transition flex items-center gap-1.5"><DownloadIcon /> JSON</button>
                        </div>
                        <button onClick={() => handleExport('csv')} className="px-3 py-1.5 bg-gray-600 text-sm text-white hover:bg-gray-500 transition flex items-center gap-1.5 -ml-px"><ExportIcon /> CSV</button>
                        <button onClick={() => handleExport('pdf')} className="px-3 py-1.5 bg-gray-600 text-sm text-white rounded-r-md hover:bg-gray-500 transition flex items-center gap-1.5 -ml-px"><ExportIcon /> PDF</button>
                        
                        <button onClick={generateShareLink} className="ml-auto px-3 py-1.5 bg-green-600 text-sm text-white rounded-md hover:bg-green-500 transition flex items-center gap-1.5"><LinkIcon /> Partilhar</button>
                    </div>
                </div>

                {filteredTasks.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredTasks.map(task => (
                            <TaskItem key={task.id} task={task} onUpdate={handleSaveTask} onDelete={handleDelete} onEdit={handleEdit} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <h2 className="text-2xl font-semibold text-gray-400">Nenhuma tarefa encontrada.</h2>
                        <p className="text-gray-500 mt-2">Crie uma nova tarefa para começar!</p>
                    </div>
                )}
            </main>
            <Footer />
            <TaskForm isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveTask} taskToEdit={taskToEdit} />
        </div>
    );
};

export default App;
