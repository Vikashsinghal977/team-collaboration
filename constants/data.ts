import { NavItem } from '@/types';

export const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    url: '/dashboard/overview',
    icon: 'dashboard',
    isActive: false,
    items: []
  },
  {
    title: 'Project Management',
    url: '/dashboard/project_management',
    icon: 'folderKanban',
    isActive: true,
    items: []
  },
  {
    title: 'Task Management',
    url: '/dashboard/task_management',
    icon: 'noteTest',
    isActive: true,
    items: []
  },
  {
    title: 'Real Time Chat',
    url: '/dashboard/time_chat',
    icon: 'messageCircle',
    isActive: true,
    items: []
  },
];
