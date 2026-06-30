import React from 'react';
import { useFirebaseHealthCheck } from './healthCheck';
import { FiCheckCircle, FiXCircle, FiAlertTriangle } from 'react-icons/fi';

const FirebaseHealthIndicator = () => {
  const { isFirebaseConnected, error } = useFirebaseHealthCheck();

  let statusClass = 'checking';
  let statusText = 'Checking Firebase connection...';
  let Icon = FiAlertTriangle;

  if (isFirebaseConnected === true) {
    statusClass = 'connected';
    statusText = 'Firebase connection is healthy.';
    Icon = FiCheckCircle;
  } else if (isFirebaseConnected === false) {
    statusClass = 'disconnected';
    statusText = 'Firebase connection failed. Check console for errors.';
    Icon = FiXCircle;
  }

  return (
    <div className={`firebase-health-indicator ${statusClass}`}>
      {isFirebaseConnected === null ? (
        <div className="health-spinner"></div>
      ) : (
        <Icon size={18} />
      )}
      <span>{statusText}</span>
      {error && <span className="error-details">({error})</span>}
    </div>
  );
};

export default FirebaseHealthIndicator;
