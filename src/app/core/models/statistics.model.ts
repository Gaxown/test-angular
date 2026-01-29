export interface StockStatisticsDTO {
  totalProducts: number;
  lowStockProducts: number;
  totalStockValue: number;
}

export interface MovementStatisticsDTO {
  totalMovements: number;
  totalEntries: number;
  totalExits: number;
}

export interface OrderStatisticsDTO {
  totalOrders: number;
  pendingOrders: number;
  validatedOrders: number;
  deliveredOrders: number;
}

export interface BonSortieStatisticsDTO {
  totalBonSorties: number;
  validatedBonSorties: number;
  draftBonSorties: number;
}

export interface SupplierStatisticsDTO {
  totalSuppliers: number;
}

export interface UserStatisticsDTO {
  totalUsers: number;
  activeUsers: number;
  usersByRole: Record<string, number>;
}

export interface StatisticsResponseDTO {
  stock: StockStatisticsDTO;
  movements: MovementStatisticsDTO;
  orders: OrderStatisticsDTO;
  bonSorties: BonSortieStatisticsDTO;
  suppliers: SupplierStatisticsDTO;
  users: UserStatisticsDTO;
}
