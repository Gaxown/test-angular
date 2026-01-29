export interface Product {
  id: number;
  reference: string;
  nom: string;
  description: string;
  stockActuel: number;
  pointCommande: number;
  uniteMesure: string;
  categorie: string;
  dateCreation?: string;
  dateModification?: string;
}

export interface CreateProductRequest {
  reference: string;
  nom: string;
  description: string;
  stockActuel: number;
  pointCommande: number;
  uniteMesure: string;
  categorie: string;
}

export interface UpdateProductRequest {
  nom?: string;
  description?: string;
  stockActuel?: number;
  pointCommande?: number;
  uniteMesure?: string;
  categorie?: string;
}
