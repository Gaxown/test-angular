export interface MenuItem {
  label: string;
  icon?: string;
  route?: string;
  requiredPermissions?: string[];
  requiredRole?: string;
  children?: MenuItem[];
}

export const MENU_CONFIG: MenuItem[] = [
  {
    label: 'Dashboard',
    icon: 'home',
    requiredPermissions: ['STATISTICS_READ'],
    route: '/admin/stats'
  },
  {
    label: 'User Management',
    icon: 'users',
    requiredPermissions: ['USER_MANAGE'],
    route: '/admin/users'
  },
  {
    label: 'Suppliers',
    icon: 'truck',
    requiredPermissions: ['FOURNISSEUR_READ'],
    route: '/suppliers'
  },
  {
    label: 'Products',
    icon: 'box',
    requiredPermissions: ['PRODUIT_READ'],
    route: '/products'
  },
  {
    label: 'Orders',
    icon: 'shopping-cart',
    requiredPermissions: ['COMMANDE_READ'],
    route: '/orders'
  },
  {
    label: 'Exit Slips',
    icon: 'file-text',
    requiredPermissions: ['BON_SORTIE_READ'],
    route: '/bon-sorties'
  },
  {
    label: 'Stock',
    icon: 'archive',
    requiredPermissions: ['STOCK_READ'],
    route: '/stock'
  },
  {
    label: 'Audit',
    icon: 'activity',
    route: '/audit',
    requiredPermissions: ['AUDIT_VIEW']
  }
];
