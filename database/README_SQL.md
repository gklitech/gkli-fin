# SQLs consolidados / arquivados

Os SQLs incrementais encontrados no projeto foram preservados em `database/_archive_incrementais`.

Para instalação zero, revise a ordem oficial do GX e execute os scripts aplicáveis ao ambiente.

Regra para futuras migrações:

- usar `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` para colunas novas;
- usar `DROP VIEW IF EXISTS ... CASCADE` antes de recriar views;
- evitar `CREATE TABLE IF NOT EXISTS` como único mecanismo de evolução de tabela já existente.

## Arquivos preservados

