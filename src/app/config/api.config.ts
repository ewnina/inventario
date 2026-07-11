import { environment } from "../../environments/environment";

export const API_CONFIG = {
  API_URL: environment.apiBaseUrl,
  auth: {
    login: `${environment.apiBaseUrl}/auth/login`,
    me: `${environment.apiBaseUrl}/auth/me`,
    logout: `${environment.apiBaseUrl}/auth/logout`
  },
  users: {
    getAll: `${environment.apiBaseUrl}/users`,
    create: `${environment.apiBaseUrl}/users`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/users/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/users/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/users/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/users/${id}`
  },
  brands: {
    getAll: `${environment.apiBaseUrl}/brands`,
    getAllFlat: `${environment.apiBaseUrl}/brands/all`,
    create: `${environment.apiBaseUrl}/brands`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/brands/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/brands/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/brands/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/brands/${id}`
  },
  models: {
    getAll: `${environment.apiBaseUrl}/models`,
    getAllFlat: `${environment.apiBaseUrl}/models/all`, 
    create: `${environment.apiBaseUrl}/models`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/models/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/models/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/models/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/models/${id}`
  },
  sites: {
    getAll: `${environment.apiBaseUrl}/sites`,
    getAllFlat: `${environment.apiBaseUrl}/sites/all`,
    create: `${environment.apiBaseUrl}/sites`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/sites/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/sites/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/sites/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/sites/${id}`
  },
  locations: {
    getAll: `${environment.apiBaseUrl}/locations`,
    getAllFlat: `${environment.apiBaseUrl}/locations/all`,
    create: `${environment.apiBaseUrl}/locations`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/locations/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/locations/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/locations/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/locations/${id}`
  },
  parentOrgs: {
    getAll: `${environment.apiBaseUrl}/parent-orgs`,
    getAllFlat: `${environment.apiBaseUrl}/parent-orgs/all`,
    create: `${environment.apiBaseUrl}/parent-orgs`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/parent-orgs/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/parent-orgs/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/parent-orgs/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/parent-orgs/${id}`
  },
  departments: {
    getAll: `${environment.apiBaseUrl}/departments`,
    getAllFlat: `${environment.apiBaseUrl}/departments/all`,
    create: `${environment.apiBaseUrl}/departments`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/departments/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/departments/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/departments/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/departments/${id}`
  },
  assetTypes: {
    getAll: `${environment.apiBaseUrl}/asset-types`,
    getAllFlat: `${environment.apiBaseUrl}/asset-types/all`,
    create: `${environment.apiBaseUrl}/asset-types`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/asset-types/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/asset-types/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/asset-types/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/asset-types/${id}`
  },
  vendors: {
    getAll: `${environment.apiBaseUrl}/vendors`,
    getAllFlat: `${environment.apiBaseUrl}/vendors/all`,
    create: `${environment.apiBaseUrl}/vendors`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/vendors/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/vendors/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/vendors/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/vendors/${id}`
  },
  assetTypeAttributes: {
    getAll: `${environment.apiBaseUrl}/asset-type-attributes`,
    byAssetType: (assetTypeId: number | string) => `${environment.apiBaseUrl}/asset-type-attributes/by-asset-type/${assetTypeId}`,
    create: `${environment.apiBaseUrl}/asset-type-attributes`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/asset-type-attributes/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/asset-type-attributes/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/asset-type-attributes/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/asset-type-attributes/${id}`
  },
  assetInventory: {
  getAll: `${environment.apiBaseUrl}/asset-inventory`,
  create: `${environment.apiBaseUrl}/asset-inventory`,
  getById: (id: number | string) => `${environment.apiBaseUrl}/asset-inventory/${id}`,
  update: (id: number | string) => `${environment.apiBaseUrl}/asset-inventory/${id}`,
  adjust: (id: number | string) => `${environment.apiBaseUrl}/asset-inventory/${id}/adjust`,
  delete: (id: number | string) => `${environment.apiBaseUrl}/asset-inventory/${id}`,
  deactivate: (id: number | string) => `${environment.apiBaseUrl}/asset-inventory/${id}/deactivate`
},
  employees: {
    getAll: `${environment.apiBaseUrl}/employees`,
    getAllFlat: `${environment.apiBaseUrl}/employees/all`,
    create: `${environment.apiBaseUrl}/employees`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/employees/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/employees/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/employees/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/employees/${id}`
  },
  roles: {
    getAll: `${environment.apiBaseUrl}/roles`,
    create: `${environment.apiBaseUrl}/roles`,
    getById: (id: number | string) => `${environment.apiBaseUrl}/roles/${id}`,
    update: (id: number | string) => `${environment.apiBaseUrl}/roles/${id}`,
    deactivate: (id: number | string) => `${environment.apiBaseUrl}/roles/${id}/deactivate`,
    delete: (id: number | string) => `${environment.apiBaseUrl}/roles/${id}`
  },
  profiles: {
    getAll: `${environment.apiBaseUrl}/profiles`,
    getById: (userId: number | string) => `${environment.apiBaseUrl}/profiles/${userId}`,
    create: `${environment.apiBaseUrl}/profiles`,
    update: (userId: number | string) => `${environment.apiBaseUrl}/profiles/${userId}`,
    delete: (userId: number | string) => `${environment.apiBaseUrl}/profiles/${userId}`
  }
};