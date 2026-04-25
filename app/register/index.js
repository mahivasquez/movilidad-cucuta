import React, { useState } from "react";
import {
  View, TextInput, Button, Text,
  StyleSheet, Alert, TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";

// ✅ Solo este import de lógica
import { authService } from "../../src/di/container";

export default function RegisterScreen() {
  const router             = useRouter();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Completa todos los campos");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Error", "La contraseña debe tener mínimo 6 caracteres");
      return;
    }
    try {
      setLoading(true);

      // Antes: createUserWithEmailAndPassword(auth, email, password)
      //        + setDoc(doc(db, "users", user.uid), { role: "user", ... })
      // Ahora: una sola línea, el caso de uso hace todo internamente
      await authService.registrar(email, password);

      Alert.alert("Registro exitoso", "Ahora puedes iniciar sesión");
      router.push("/login");
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Crear cuenta</Text>
      <TextInput
        placeholder="Correo electrónico"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        placeholder="Contraseña"
        style={styles.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Button
        title={loading ? "Registrando..." : "Registrarme"}
        onPress={handleRegister}
      />
      <TouchableOpacity onPress={() => router.push("/login")}>
        <Text style={styles.link}>¿Ya tienes cuenta? Inicia sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#f8f9fa" },
  title:     { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 20 },
  input:     { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, marginVertical: 8 },
  link:      { color: "#007AFF", marginTop: 15, textAlign: "center" },
});