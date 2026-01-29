export interface Supplier {
  id?: number;
  raisonSociale: string;
  adresse: string;
  ville: string;
  personneContact: string;
  email: string;
  telephone: string;
  ice: string;
  dateCreation?: string;
  dateModification?: string;
}

export interface CreateSupplierRequest {
  raisonSociale: string;
  adresse: string;
  ville: string;
  personneContact: string;
  email: string;
  telephone: string;
  ice: string;
}

export interface UpdateSupplierRequest {
  raisonSociale: string;
  adresse: string;
  ville: string;
  personneContact: string;
  email: string;
  telephone: string;
  ice: string;
}
