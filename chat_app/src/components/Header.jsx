import { TrendingUp } from 'lucide-react'; // Add this import

const Header = () => {
  return (
    <div className="header">
      <div className="header-content">
        <div className="header-flex">
          <div className="header-icon">
            <TrendingUp className="icon-lg" />
          </div>
          <div>
            <h1 className="header-title">Sales Analytics</h1>
            <p className="header-subtitle">
              Ask me anything about your sales data
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;