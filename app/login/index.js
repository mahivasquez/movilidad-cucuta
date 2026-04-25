import React, { useState } from "react";
import {
  View, TextInput, Button, Text,
  StyleSheet, Alert, TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";

// ✅ Solo este import de lógica — adiós firebase/auth y firebase/firestore
import { authService } from "../../src/di/container";

export default function LoginScreen() {
  const router             = useRouter();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Completa todos los campos");
      return;
    }
    try {
      setLoading(true);

      // Antes: signInWithEmailAndPassword(auth, email, password)
      //        + getDoc(doc(db, "users", user.uid)) para leer el rol
      // Ahora: una sola línea, el caso de uso hace todo eso internamente
      const usuario = await authService.iniciarSesion(email, password);

      // Antes: if (data.role === "admin")
      // Ahora: método del modelo Usuario
      if (usuario.esAdmin()) {
        Alert.alert("Bienvenido administrador");
        router.push("/admin/dashboard");
      } else {
        router.push("/");
      }
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Iniciar sesión</Text>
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
        title={loading ? "Ingresando..." : "Iniciar sesión"}
        onPress={handleLogin}
      />
      <TouchableOpacity onPress={() => router.push("/register")}>
        <Text style={styles.link}>¿No tienes cuenta? Regístrate</Text>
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