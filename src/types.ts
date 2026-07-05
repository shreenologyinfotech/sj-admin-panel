export interface DatabaseColumn {
  name: string;
  type: 'integer' | 'bigInteger' | 'string' | 'text' | 'boolean' | 'decimal' | 'timestamp' | 'json';
  nullable: boolean;
  unsigned?: boolean;
  autoIncrement?: boolean;
  default?: string;
  isPrimaryKey?: boolean;
  indexType?: 'none' | 'index' | 'unique' | 'foreign';
  foreignTable?: string;
  foreignColumn?: string;
}

export interface DatabaseTable {
  name: string;
  columns: DatabaseColumn[];
  rowCount: number;
}

export interface BreadField {
  field: string;
  type: 'text' | 'number' | 'email' | 'password' | 'textarea' | 'editor' | 'select' | 'checkbox' | 'radio' | 'switch' | 'image' | 'file' | 'date' | 'datetime' | 'json' | 'code';
  display_name: string;
  required: boolean;
  nullable: boolean;
  validation_rules: string;
  default_value: string;
  browse: boolean;
  read: boolean;
  edit: boolean;
  add: boolean;
  order: number;
  options: {
    choices?: { label: string; value: string }[];
    placeholder?: string;
    editor_type?: 'ckeditor' | 'tinymce' | 'markdown';
    relationship?: {
      type: 'belongsTo' | 'belongsToMany' | 'hasOne' | 'hasMany';
      model: string;
      foreign_key: string;
      local_key: string;
      display_column: string;
    };
  };
}

export interface BreadConfig {
  id: string;
  table_name: string;
  slug: string;
  model_name: string;
  display_name_singular: string;
  display_name_plural: string;
  icon: string;
  fields: BreadField[];
  controller_name: string;
  policy_name: string;
}

export interface MenuItem {
  id: string;
  title: string;
  url: string;
  icon: string;
  route_name?: string;
  permissions?: string;
  target?: '_self' | '_blank';
  order: number;
  children?: MenuItem[];
}

export interface SettingItem {
  id: string;
  key: string;
  display_name: string;
  value: string;
  type: 'text' | 'textarea' | 'boolean' | 'number' | 'image' | 'file' | 'select' | 'json';
  group: 'Site' | 'Mail' | 'SEO' | 'Social' | 'Analytics';
  options?: string; // For selects, JSON structure
}

export interface MediaFile {
  id: string;
  name: string;
  type: 'image' | 'folder' | 'file';
  size?: string;
  path: string;
  url?: string;
}

export interface AuditLog {
  id: string;
  user_email: string;
  action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'BACKUP' | 'SCHEMA_CHANGE';
  description: string;
  ip_address: string;
  user_agent: string;
  timestamp: string;
}

export interface SystemLog {
  id: string;
  level: 'info' | 'warning' | 'error' | 'debug';
  message: string;
  timestamp: string;
  context?: string;
}

export interface SystemBackup {
  id: string;
  file_name: string;
  size: string;
  timestamp: string;
}
