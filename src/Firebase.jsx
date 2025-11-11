import { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, deleteToken, onMessage } from 'firebase/messaging';

function Firebase() {
  const [fcmToken, setFcmToken] = useState('');
  const [isTokenValid, setIsTokenValid] = useState(null);
  const [status, setStatus] = useState('');

  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
  };

  console.log(firebaseConfig)

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

  useEffect(() => {
    generateNewToken();
  }, []);

  const generateNewToken = async () => {
    setStatus('Génération en cours...');
    
    try {
      const app = initializeApp(firebaseConfig);
      const messaging = getMessaging(app);

      // Demander la permission
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        console.log('Permission accordée');

        // Obtenir le token
        const token = await getToken(messaging, {
          vapidKey: vapidKey
        });

        if (token) {
          console.log('Nouveau Token FCM:', token);
          setFcmToken(token);
          setIsTokenValid(true);
          setStatus('✅ Token généré');
          
          // Tester le token avec le backend
        } else {
          setStatus('❌ Aucun token généré');
        }
      } else {
        setStatus('❌ Permission refusée');
      }

      // Écouter les messages en foreground
      onMessage(messaging, (payload) => {
        console.log('Message reçu:', payload);
      });

    } catch (error) {
      console.error('Erreur Firebase:', error);
      setIsTokenValid(false);
      setStatus('❌ Erreur: ' + error.message);
    }
  };

  const generateBrandNewToken = async () => {
    setStatus('Création nouveau token...');
    
    try {
      const app = initializeApp(firebaseConfig);
      const messaging = getMessaging(app);

      // 1. SUPPRIMER l'ancien token d'abord
      await deleteToken(messaging);
      console.log('Ancien token supprimé');

      // 2. Attendre un peu
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 3. Forcer un NOUVEAU token
      const token = await getToken(messaging, {
        vapidKey: vapidKey
      });

      if (token) {
        console.log('🎉 NOUVEAU Token FCM:', token);
        setFcmToken(token);
        setIsTokenValid(true);
        setStatus('✅ NOUVEAU token créé');
        
      } else {
        setStatus('❌ Aucun nouveau token généré');
      }

    } catch (error) {
      console.error('Erreur création nouveau token:', error);
      setStatus('❌ Erreur: ' + error.message);
    }
  };

  const clearAllAndGenerate = async () => {
    setStatus('Nettoyage et régénération...');
    setFcmToken('');
    setIsTokenValid(null);
    
    // Clear le localStorage
    localStorage.removeItem('firebase-token');
    
    // Attendre un peu
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Générer un nouveau token
    await generateBrandNewToken();
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Firebase FCM</h2>

      <div>
        <strong>Token FCM:</strong>
        <div style={{ 
          background: '#f5f5f5', 
          padding: '10px', 
          margin: '10px 0', 
          wordBreak: 'break-all',
          fontSize: '12px',
          border: '1px solid #ddd'
        }}>
          {fcmToken || 'Aucun token...'}
        </div>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <button 
          onClick={generateNewToken}
          style={{ 
            margin: '5px', 
            padding: '8px 15px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Générer Token
        </button>

        <button 
          onClick={generateBrandNewToken}
          style={{ 
            margin: '5px', 
            padding: '8px 15px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          🆕 Nouveau Token
        </button>

        <button 
          onClick={clearAllAndGenerate}
          style={{ 
            margin: '5px', 
            padding: '8px 15px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          🔄 Tout Reset
        </button>
      </div>

      {status && (
        <div style={{ 
          padding: '10px', 
          margin: '10px 0',
          backgroundColor: status.includes('❌') ? '#f8d7da' : '#d4edda',
          border: `1px solid ${status.includes('❌') ? '#f5c6cb' : '#c3e6cb'}`,
          borderRadius: '4px'
        }}>
          <strong>Status:</strong> {status}
        </div>
      )}

      {isTokenValid !== null && (
        <div style={{
          color: isTokenValid ? 'green' : 'red',
          margin: '10px 0',
          fontWeight: 'bold'
        }}>
          {isTokenValid ? '✅ Token valide' : '❌ Token invalide'}
        </div>
      )}
    </div>
  );
}

export default Firebase;