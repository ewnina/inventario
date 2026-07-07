export interface MenuItem {
  label: string;
  icon?: string;
  route?: string;
  badge?: { text: string; color: string };
  children?: MenuItem[];
  isHeader?: boolean;
  expanded?: boolean;
}
