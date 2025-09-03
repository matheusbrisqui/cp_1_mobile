import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type User = {
  id: string;
  name: string;
  email: string;
  imageUrl: string;
};

const AVATAR_URL =
  "https://cdn.pixabay.com/photo/2016/11/18/23/38/child-1837375_960_720.png";

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  // Carregar dados salvos
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const data = await AsyncStorage.getItem("users");
    if (data) setUsers(JSON.parse(data));
  };

  const saveUsers = async (newUsers: User[]) => {
    setUsers(newUsers);
    await AsyncStorage.setItem("users", JSON.stringify(newUsers));
  };

  const handleAddOrUpdate = () => {
    if (!name || !email || !imageUrl) {
      alert("Todos os campos devem ser preenchidos!");
      return;
    }

    if (editingId) {
      const updated = users.map((u) =>
        u.id === editingId ? { ...u, name, email, imageUrl } : u
      );
      saveUsers(updated);
      setEditingId(null);
    } else {
      const newUser: User = {
        id: Date.now().toString(),
        name,
        email,
        imageUrl,
      };
      saveUsers([...users, newUser]);
    }

    setName("");
    setEmail("");
    setImageUrl("");
  };

  const handleDelete = (id: string) => {
    const filtered = users.filter((u) => u.id !== id);
    saveUsers(filtered);
  };

  const handleEdit = (user: User) => {
    setName(user.name);
    setEmail(user.email);
    setImageUrl(user.imageUrl);
    setEditingId(user.id);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CheckPoint CRUD</Text>

      <TextInput
        style={styles.input}
        placeholder="Nome"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="URL da Imagem"
        value={imageUrl}
        onChangeText={setImageUrl}
      />

      <TouchableOpacity style={styles.button} onPress={handleAddOrUpdate}>
        <Text style={styles.buttonText}>
          {editingId ? "Atualizar" : "Adicionar"}
        </Text>
      </TouchableOpacity>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.avatar} />
            ) : (
              <Image source={{ uri: AVATAR_URL }} style={styles.avatar} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.cardText}>{item.name}</Text>
              <Text>{item.email}</Text>
            </View>
            <TouchableOpacity onPress={() => handleEdit(item)}>
              <Text style={styles.edit}>✏️</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Text style={styles.delete}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#ed145b",
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  button: {
    backgroundColor: "#ed145b",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  cardText: {
    fontWeight: "bold",
    fontSize: 16,
  },
  edit: {
    marginHorizontal: 8,
    fontSize: 18,
  },
  delete: {
    fontSize: 18,
    color: "red",
  },
});
