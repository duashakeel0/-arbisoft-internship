export interface NavLinkItem {
  label: string;
  path: string;
}

export const navLinks: NavLinkItem[] = [
  {
    label: "Dashboard",
    path: "/",
  },
  {
    label: "Students",
    path: "/students",
  },
  {
    label: "Attendance",
    path: "/attendance",
  },
];
