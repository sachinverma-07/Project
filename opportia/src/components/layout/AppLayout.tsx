import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { FloatingChatbot } from '../common/FloatingChatbot';

export function AppLayout({
  mode = 'student',
  children,
}: {
  mode?: 'student' | 'employer' | 'admin';
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="d-flex min-vh-100">
      {mobileOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-lg-none"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)', zIndex: 1040 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Sidebar mode={mode} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="d-flex flex-column flex-grow-1 min-w-0 pb-5 pb-lg-0">
        <TopBar onOpenMobile={() => setMobileOpen(true)} />
        <main className="flex-grow-1 p-3 p-sm-4" style={{ maxWidth: '1280px', width: '100%', margin: '0 auto' }}>
          {children}
        </main>
      </div>

      <FloatingChatbot />

      {/* Mobile Bottom Navigation */}
      <nav
        className="op-bottom-nav fixed-bottom d-flex d-lg-none justify-content-around py-2"
        aria-label="Mobile navigation"
      >
        {[
          { to: '/dashboard', icon: 'bi-grid-1x2', label: 'Home' },
          { to: '/explore', icon: 'bi-compass', label: 'Explore' },
          { to: '/eligibility', icon: 'bi-check2-square', label: 'Check' },
          { to: '/applications', icon: 'bi-kanban', label: 'Track' },
          { to: '/ai-chatbot', icon: 'bi-chat-dots', label: 'AI' },
        ].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `text-decoration-none d-flex flex-column align-items-center small ${
                isActive ? 'text-primary fw-semibold' : 'op-text-secondary'
              }`
            }
            style={{ fontSize: '11px' }}
          >
            <i className={`bi ${item.icon} fs-5`} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
