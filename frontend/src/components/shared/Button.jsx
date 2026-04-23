import React from 'react';

export const Button = ({ children, onClick, disabled, className = '', variant = 'primary', ...props }) => {
  const baseStyles = 'px-4 py-2 rounded-xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2';
  
  const variants = {
    primary: 'bg-gradient-to-r from-iplGold to-yellow-500 hover:from-yellow-400 hover:to-yellow-300 text-iplDark shadow-[0_0_15px_rgba(234,179,8,0.4)]',
    secondary: 'bg-gray-800 text-gray-400 hover:text-white',
    active: 'bg-iplGold text-iplDark',
    purple: 'bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_15px_rgba(147,51,234,0.4)]',
    danger: 'bg-red-600 hover:bg-red-500 text-white',
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
