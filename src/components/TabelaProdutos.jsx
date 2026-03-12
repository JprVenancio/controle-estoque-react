export default function TabelaProdutos({
  produtosFiltrados,
  busca,
  setBusca,
  ordenacao,
  setOrdenacao,
  filtroCategoria,
  setFiltroCategoria,
  categoriasDisponiveis,
  editarProduto,
  removerProduto,
  exportarCSV,
  styles,
}) {
  return (
    <section style={styles.card}>
      <div style={styles.listHeader}>
        <h2 style={styles.sectionTitle}>Produtos em estoque</h2>

        <div style={styles.filtersContainer}>
          <input
            type="text"
            placeholder="Buscar por nome, categoria ou código"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            style={styles.input}
          />

          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
            style={styles.select}
          >
            <option value="todas">Todas as categorias</option>
            {categoriasDisponiveis.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>

          <select
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value)}
            style={styles.select}
          >
            <option value="nome">Ordenar por nome</option>
            <option value="preco">Ordenar por preço</option>
            <option value="quantidade">Ordenar por quantidade</option>
          </select>

          <button onClick={exportarCSV} style={styles.exportButton}>
            Exportar CSV
          </button>
        </div>
      </div>

      {produtosFiltrados.length === 0 ? (
        <p style={styles.emptyText}>
          Nenhum produto cadastrado ainda. Adicione seu primeiro produto acima.
        </p>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Código</th>
                <th style={styles.th}>Nome</th>
                <th style={styles.th}>Categoria</th>
                <th style={styles.th}>Quantidade</th>
                <th style={styles.th}>Preço</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtosFiltrados.map((produto) => {
                const estoqueBaixo = produto.quantidade <= 5;

                return (
                  <tr
                    key={produto.id}
                    style={estoqueBaixo ? styles.lowStockRow : undefined}
                  >
                    <td style={styles.td}>
                      <span style={styles.codigoBadge}>
                        {produto.codigo || "Sem código"}
                      </span>
                    </td>
                    <td style={styles.td}>{produto.nome}</td>
                    <td style={styles.td}>{produto.categoria}</td>
                    <td style={styles.td}>{produto.quantidade}</td>
                    <td style={styles.td}>R$ {produto.preco.toFixed(2)}</td>
                    <td style={styles.td}>
                      R$ {(produto.quantidade * produto.preco).toFixed(2)}
                    </td>
                    <td style={styles.td}>
                      {estoqueBaixo ? (
                        <span style={styles.badgeWarning}>Estoque baixo</span>
                      ) : (
                        <span style={styles.badgeSuccess}>Em estoque</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button
                          onClick={() => editarProduto(produto)}
                          style={styles.editButton}
                        >
                          Editar
                        </button>

                        <button
                          onClick={() => removerProduto(produto.id)}
                          style={styles.deleteButton}
                        >
                          Remover
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}