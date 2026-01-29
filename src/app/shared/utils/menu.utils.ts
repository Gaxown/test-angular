import { AuthorizationService } from '../../core/auth/authorization.service';
import { MenuItem } from '../../core/config/menu.config';

export function iconPath(icon?: string): string {
  switch (icon) {
    case 'dashboard':
      return 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z';
    case 'users':
      return 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z';
    case 'user':
      return 'M16 14a4 4 0 01-8 0v-1a4 4 0 118 0v1zm-2 7H8a4 4 0 01-4-4v-1a6 6 0 0112 0v1a4 4 0 01-4 4z';
    case 'truck':
      return 'M20 13V7a2 2 0 00-2-2H6a2 2 0 00-2 2v6m16 0v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4m16 0H4m16 0a2 2 0 002-2v-2a2 2 0 00-2-2h-4m-8 0H4a2 2 0 00-2 2v2a2 2 0 002 2';
    case 'box':
      return 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10m0 0l-8-4m8 4l8-4';
    case 'shopping-cart':
      return 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 7m13-7l2 7m-5-7v7m-4-7v7';
    case 'file-text':
      return 'M9 12h6m-6 4h6M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6';
    case 'archive':
      return 'M20 6H4m16 0a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2m16 0V4a2 2 0 00-2-2H6a2 2 0 00-2 2v2m5 4h6';
    case 'activity':
      return 'M22 12h-4l-3 9-4-18-3 9H2';
    default:
      return '';
  }
}

export function filterMenu(items: MenuItem[], authorization: AuthorizationService): MenuItem[] {
  return items.reduce<MenuItem[]>((visible, item) => {
    if (item.requiredPermissions && !authorization.canAny(item.requiredPermissions)) {
      return visible;
    }

    if (item.children?.length) {
      const children = item.children.filter(child =>
        child.requiredPermissions ? authorization.canAny(child.requiredPermissions) : true
      );
      if (children.length > 0) {
        visible.push({ ...item, children });
      }
      return visible;
    }

    visible.push({ ...item });
    return visible;
  }, []);
}
