-- Roles de aplicação (valem para o cluster inteiro, por isso fora das migrations).
-- Senhas de desenvolvimento (iguais ao nome). Em produção, o operador cria as roles com senhas fortes.
create role app_user login password 'app_user' nobypassrls;
create role app_system login password 'app_system' bypassrls;
create role app_worker login password 'app_worker' nobypassrls;
