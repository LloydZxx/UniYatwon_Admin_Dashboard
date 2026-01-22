import React from "react";

const Header = () => {
  return (
    <header className="admin-header">
      {/* Left */}
      <h1 className="header-title">Dashboard</h1>

      {/* Right */}
      <div className="header-search">
        <input
          type="text"
          placeholder="Search..."
        />
      </div>
    </header>
  );
};

export default Header;
