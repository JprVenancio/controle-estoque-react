export default function FormularioProduto({
  nome,
  setNome,
  categoria,
  setCategoria,
  quantidade,
  setQuantidade,
  preco,
  setPreco,
  editandoId,
  adicionarOuEditarProduto,
  limparFormulario,
  limparEstoque,
  styles,
}) {
  return (
    <section style={styles.card}>
      <div style={styles.topSectionHeader}>
        <h2 style={styles.sectionTitle}>
          {editandoId ? "Editar produto" : "Cadastrar produto"}
        </h2>

        <button onClick={limparEstoque} style={styles.clearButton}>
          Limpar estoque
        </button>
      </div>

      <form onSubmit={adicionarOuEditarProduto} style={styles.form}>
        <input
          type="text"
          placeholder="Nome do produto"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          style={styles.input}
        />

        <input
          type="text"
          placeholder="Categoria"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          style={styles.input}
        />

        <input
          type="number"
          placeholder="Quantidade"
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
          style={styles.input}
          min="0"
        />

        <input
          type="number"
          placeholder="Preço"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
          style={styles.input}
          min="0"
          step="0.01"
        />

        <button type="submit" style={styles.button}>
          {editandoId ? "Salvar alterações" : "Adicionar produto"}
        </button>

        {editandoId && (
          <button
            type="button"
            onClick={limparFormulario}
            style={styles.cancelButton}
          >
            Cancelar edição
          </button>
        )}
      </form>
    </section>
  );
}