import {UserRole} from './index.model';


export interface User {
  id: number,
  username: string,
  email: string,
  roleName: UserRole,
  enabled: boolean,
  permissions?: Array<string | { name: string }>,
  authorities?: Array<string | { name: string }>
}


