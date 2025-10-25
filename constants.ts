
import { Priority, Status } from './types';

export const PRIORITY_COLORS: { [key in Priority]: string } = {
  [Priority.High]: 'bg-red-500 text-white',
  [Priority.Medium]: 'bg-yellow-500 text-black',
  [Priority.Low]: 'bg-green-500 text-white',
};

export const STATUS_COLORS: { [key in Status]: string } = {
  [Status.ToDo]: 'bg-gray-500 text-white',
  [Status.InProgress]: 'bg-blue-500 text-white',
  [Status.Done]: 'bg-purple-500 text-white',
};

export const PRIORITY_BORDER_COLORS: { [key in Priority]: string } = {
    [Priority.High]: 'border-red-500',
    [Priority.Medium]: 'border-yellow-500',
    [Priority.Low]: 'border-green-500',
};
