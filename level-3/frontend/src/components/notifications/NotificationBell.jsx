import { Bell } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useState } from 'react';

export default function NotificationBell() {
  const { unreadCount } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-brand-light rounded-btn transition-colors"
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-primary-emerald text-white text-xs rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
      
      {isOpen && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-card shadow-card p-4">
          <h3 className="font-bold text-brand-black mb-2">Notifications</h3>
          {unreadCount === 0 ? (
            <p className="text-brand-text text-sm">No new notifications</p>
          ) : (
            <p className="text-primary-emerald text-sm">{unreadCount} unread</p>
          )}
        </div>
      )}
    </div>
  );
}
