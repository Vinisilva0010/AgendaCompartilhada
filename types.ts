
export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export enum Status {
  ToDo = 'To Do',
  InProgress = 'In Progress',
  Done = 'Done',
}

export interface Task {
  id: string;
  name: string;
  description: string;
  priority: Priority;
  dueDate: string;
  assignedTo?: string;
  status: Status;
}

export interface Filters {
    query: string;
    status: Status | 'All';
    priority: Priority | 'All';
    assignedTo: string;
    dueDate: string;
}
