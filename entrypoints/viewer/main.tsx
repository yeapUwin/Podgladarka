import { createRoot } from 'react-dom/client';
import { ViewerApp } from './App';
import '../../src/ui/styles.css';

createRoot(document.getElementById('root')!).render(<ViewerApp />);
