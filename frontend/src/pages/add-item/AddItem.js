import React from 'react';
import { useNavigate } from 'react-router-dom';
import AddItemForm from '../../components/AddItemForm';
import './AddItem.css';

function AddItem() {
  const navigate = useNavigate();

  return (
    <main className="add-item-page">
      <h1>Add item</h1>
      <AddItemForm onCreated={() => navigate('/')} />
    </main>
  );
}

export default AddItem;
