// Горна навигация. На десктоп – бутони; на телефон – меню (Drawer).
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import { AppBar, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Toolbar } from '@mui/material';
import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { paths } from '../../router/paths';
import { Logo } from './Logo';
import { NAV_ITEMS } from './navItems';

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <AppBar position="sticky" color="transparent" elevation={0} className="border-b border-line backdrop-blur-xl">
      <Toolbar className="mx-auto w-full max-w-7xl gap-4 px-4 sm:px-6">
        <Link to={paths.home} className="mr-auto">
          <Logo />
        </Link>

        {/* Десктоп навигация */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  isActive ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon fontSize="small" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Мобилно меню */}
        <IconButton className="md:hidden" onClick={() => setOpen(true)} aria-label="Отвори менюто">
          <MenuRoundedIcon />
        </IconButton>
      </Toolbar>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <div className="flex w-72 items-center justify-between border-b border-line p-4">
          <Logo />
          <IconButton onClick={() => setOpen(false)} aria-label="Затвори менюто">
            <CloseRoundedIcon />
          </IconButton>
        </div>
        <List>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <ListItemButton key={to} component={NavLink} to={to} end={end} onClick={() => setOpen(false)}>
              <ListItemIcon>
                <Icon />
              </ListItemIcon>
              <ListItemText primary={label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
    </AppBar>
  );
}
