import { TablaDragAndDrop } from './components/TablaDragAndDrop';

const documentColumns = [
  { key: 'priority', title: 'Prioridad' },
  { key: 'name', title: 'Nombre del Documento' },
];

function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-10">
      <div className="max-w-5xl mx-auto">
        <TablaDragAndDrop columns={documentColumns} />
      </div>
    </div>
  );
}

export default App;