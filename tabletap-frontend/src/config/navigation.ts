import type { Role } from "../types/auth";

export const roleHome: Record<Role, string> = {
  SUPER_ADMIN: "/admin",
  OWNER: "/owner",
  KITCHEN: "/kitchen",
  WAITER: "/waiter",
  CASHIER: "/cashier",
  CUSTOMER: "/customer",
};

export const roleLabel: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  OWNER: "Restaurant Owner",
  KITCHEN: "Kitchen Staff",
  WAITER: "Waiter",
  CASHIER: "Cashier",
  CUSTOMER: "Customer",
};

export interface NavItem {
  label: string;
  path?: string; // has a page today
  soon?: string; // planned for a later day
}

export const navByRole: Record<Role, NavItem[]> = {
  SUPER_ADMIN: [
    { label: "Dashboard", path: "/admin" },
    { label: "Restaurants", path: "/admin/restaurants" },
    { label: "Platform users", soon: "Later" },
  ],

  OWNER: [
    { label: "Dashboard", path: "/owner" },
    { label: "Branches", path: "/owner/branches" },
    { label: "Tables & QR codes", path: "/owner/tables" },
    { label: "Menu", soon: "Day 5" },
    { label: "Orders", soon: "Day 6" },
    { label: "Reports", soon: "Day 9" },
    { label: 'Menu', path: '/owner/menu' },
  ],

  KITCHEN: [
    { label: "Kitchen display", path: "/kitchen" },
    { label: "Live orders", soon: "Day 8" },
  ],

  WAITER: [
    { label: "Service desk", path: "/waiter" },
    { label: "Ready orders", soon: "Day 8" },
  ],

  CASHIER: [
    { label: "Billing", path: "/cashier" },
    { label: "Cash payments", soon: "Day 7" },
  ],

  CUSTOMER: [
    { label: "My account", path: "/customer" },
    { label: "Order history", soon: "Day 6" },
  ],
};
