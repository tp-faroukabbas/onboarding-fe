import { BrowserRouter, Route } from 'react-router-dom';
import { RecipeManagementPage } from './pages/RecipeManagementPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Route path="/" component={RecipeManagementPage} />
    </BrowserRouter>
  );
}

export default App;
