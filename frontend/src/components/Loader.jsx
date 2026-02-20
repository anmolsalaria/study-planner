/**
 * Loader Component
 * Displays a loading spinner
 */

import './Loader.css';

const Loader = ({ fullScreen = false, size = 'medium' }) => {
  if (fullScreen) {
    return (
      <div className="loader-fullscreen">
        <div className={`loader loader-${size}`}></div>
        <p>Loading...</p>
      </div>
    );
  }

  return <div className={`loader loader-${size}`}></div>;
};

export default Loader;
