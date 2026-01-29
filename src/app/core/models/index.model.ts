import {PaginatedResponse} from '../services/pagination.store';

export interface GenericState<T> {
  data: PaginatedResponse<T>;
  isLoading: boolean;
  error: string | null;
}




export enum UserRole {
  ADMIN = 'ADMIN',
  RESPONSABLE_ACHATS = 'RESPONSABLE_ACHATS',
  MAGASINIER = 'MAGASINIER',
  CHEF_ATELIER = 'CHEF_ATELIER'
}


export interface AssignRoleRequest {
  roleId: number;
}

export interface Role {
  id: number;
  name: UserRole;
}

export interface Permission {
  id: number;
  name: string;
  description: string;
  action:string;
  resource: string
}
export interface ModifyPermissionRequest {
  permissionId: number;
  granted: boolean;
}


export const ALL_PERMISSIONS: Permission[] = [
  // FOURNISSEUR Permissions
  { id: 1, name: 'FOURNISSEUR_CREATE', description: 'Créer/Modifier/Supprimer fournisseur', resource: 'FOURNISSEUR', action: 'WRITE' },
  { id: 2, name: 'FOURNISSEUR_READ', description: 'Consulter fournisseur', resource: 'FOURNISSEUR', action: 'READ' },

  // PRODUIT Permissions
  { id: 3, name: 'PRODUIT_CREATE', description: 'Créer/Modifier/Supprimer produit', resource: 'PRODUIT', action: 'WRITE' },
  { id: 4, name: 'PRODUIT_READ', description: 'Consulter produit', resource: 'PRODUIT', action: 'READ' },
  { id: 5, name: 'PRODUIT_CONFIGURE_ALERT', description: 'Configurer seuils d\'alerte', resource: 'PRODUIT', action: 'CONFIGURE' },

  // COMMANDE FOURNISSEUR Permissions
  { id: 6, name: 'COMMANDE_CREATE', description: 'Créer/Modifier commande fournisseur', resource: 'COMMANDE', action: 'WRITE' },
  { id: 7, name: 'COMMANDE_VALIDATE', description: 'Valider commande fournisseur', resource: 'COMMANDE', action: 'VALIDATE' },
  { id: 8, name: 'COMMANDE_CANCEL', description: 'Annuler commande fournisseur', resource: 'COMMANDE', action: 'CANCEL' },
  { id: 9, name: 'COMMANDE_RECEIVE', description: 'Réceptionner commande fournisseur', resource: 'COMMANDE', action: 'RECEIVE' },
  { id: 10, name: 'COMMANDE_READ', description: 'Consulter commande fournisseur', resource: 'COMMANDE', action: 'READ' },

  // STOCK & LOTS Permissions
  { id: 11, name: 'STOCK_READ', description: 'Consulter stock/lots', resource: 'STOCK', action: 'READ' },
  { id: 12, name: 'STOCK_VALUATION_READ', description: 'Voir valorisation FIFO', resource: 'STOCK', action: 'VALUATION' },
  { id: 13, name: 'STOCK_HISTORY_READ', description: 'Consulter historique mouvements', resource: 'STOCK', action: 'HISTORY' },

  // BON DE SORTIE Permissions
  { id: 14, name: 'BON_SORTIE_CREATE', description: 'Créer bon de sortie (brouillon)', resource: 'BON_SORTIE', action: 'WRITE' },
  { id: 15, name: 'BON_SORTIE_VALIDATE', description: 'Valider bon de sortie', resource: 'BON_SORTIE', action: 'VALIDATE' },
  { id: 16, name: 'BON_SORTIE_CANCEL', description: 'Annuler bon de sortie', resource: 'BON_SORTIE', action: 'CANCEL' },
  { id: 17, name: 'BON_SORTIE_READ', description: 'Consulter bon de sortie', resource: 'BON_SORTIE', action: 'READ' },

  // ADMINISTRATION Permissions
  { id: 18, name: 'USER_MANAGE', description: 'Gérer utilisateurs', resource: 'USER', action: 'MANAGE' },
  { id: 19, name: 'AUDIT_VIEW', description: 'Voir logs d\'audit', resource: 'AUDIT', action: 'VIEW' },
];
