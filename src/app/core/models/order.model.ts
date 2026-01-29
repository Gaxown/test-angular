import { Supplier } from './supplier.model';
import { Product } from './product.model';

export type OrderStatus = 'EN_ATTENTE' | 'VALIDEE' | 'LIVREE' | 'ANNULEE';

export interface OrderLine {
  id: number;
  produit: Product;
  quantite: number;
  prixUnitaire: number;
  montantLigneTotal: number;
}

export interface Order {
  id: number;
  fournisseur: Supplier;
  numeroCommande: string;
  dateCommande: string;
  dateLivraisonPrevue: string;
  dateLivraisonEffective: string | null;
  statut: OrderStatus;
  montantTotal: number;
  lignesCommande: OrderLine[];
  updatedAt: string;
}

export interface CreateOrderLine {
  produitId: number;
  quantite: number;
  prixUnitaire: number;
}

export interface CreateOrderRequest {
  fournisseurId: number;
  dateLivraisonPrevue: string;
  lignes: CreateOrderLine[];
}

export interface UpdateOrderRequest {
  fournisseurId?: number;
  dateLivraisonPrevue: string;
  lignes: CreateOrderLine[];
}
