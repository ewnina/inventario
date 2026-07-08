export interface MenuItem {
  label: string;
  icon?: string;
  route?: string;
  badge?: { text: string; color: string };
  separator?: boolean;
  children?: MenuItem[];
  isHeader?: boolean;
  expanded?: boolean;
}
