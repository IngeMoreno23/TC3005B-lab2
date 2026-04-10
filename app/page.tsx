'use client'
import Image from "next/image";
import { useEffect, useState } from 'react'
import { addDoc, collection, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from './../firebase/firebase.config';

type Item = {
  id: string;
  name: string;
  email: string;
  phone: string;
  profileUrl: string;
}

type ItemForm = Omit<Item, 'id'>

const emptyForm: ItemForm = { name: '', email: '', phone: '', profileUrl: '' }

export default function Home() {
  const [form, setForm] = useState<ItemForm>(emptyForm);
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    fetchItems()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleAdd = async () => {
    await addDoc(collection(db, 'items'), { ...form });
    setForm(emptyForm);
    fetchItems();
  }
  const handleDelete = async (id: string) => {
    if (!id) return;
    await deleteDoc(doc(db, 'items', id));
    fetchItems();
  }
  const handleEdit = async (item: Item) => {
    const newName = prompt("Nuevo nombre", item.name);
    if (!newName) return;
    await updateDoc(doc(db, 'items', item.id), { name: newName });
    fetchItems();
  }
  const fetchItems = async () => {
    const snapshot = await getDocs(collection(db, 'items'))
    setItems(snapshot.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name,
      email: doc.data().email,
      phone: doc.data().phone,
      profileUrl: doc.data().profileUrl
    })));
  }

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-
screen p-8 pb-20 gap-16 sm:p-20" >
      <h1>NextJS Firebase</h1>
      <div className="flex flex-col gap-2 w-full max-w-sm">
        <input
          type="text"
          name="name"
          placeholder="Nombre"
          className="border-2 p-1"
          value={form.name}
          onChange={handleChange}
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          className="border-2 p-1"
          value={form.email}
          onChange={handleChange}
        />
        <input
          type="tel"
          name="phone"
          placeholder="Teléfono"
          className="border-2 p-1"
          value={form.phone}
          onChange={handleChange}
        />
        <input
          type="url"
          name="profileUrl"
          placeholder="URL de perfil"
          className="border-2 p-1"
          value={form.profileUrl}
          onChange={handleChange}
        />
        <button className="border p-2 bg-blue-500 text-white" onClick={handleAdd}>
          Agregar
        </button>
      </div>

      <table className="w-full max-w-2xl border-collapse text-sm self-start">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="border p-2">Foto</th>
            <th className="border p-2">Nombre</th>
            <th className="border p-2">Email</th>
            <th className="border p-2">Teléfono</th>
            <th className="border p-2">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="border p-2">
                {item.profileUrl ? (
                  <img
                    src={item.profileUrl}
                    alt={item.name}
                    width={40}
                    height={40}
                    className="rounded-full object-cover"
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xs">
                    N/A
                  </div>
                )}
              </td>
              <td className="border p-2">{item.name}</td>
              <td className="border p-2">{item.email}</td>
              <td className="border p-2">{item.phone}</td>
              <td className="border p-2">
                <div className="flex gap-1">
                  <button
                    className="p-2 border bg-yellow-500 text-white cursor-pointer rounded"
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </button>
                  <button
                    className="p-2 border bg-red-500 text-white cursor-pointer rounded"
                    onClick={() => handleDelete(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
