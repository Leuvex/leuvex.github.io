# Leuvex

> Проекты Макса (Leuvex): библиотека ytmusicapi-rs для работы с YouTube Music на Rust и прошивка Link OS для Netis MW5360. Исходный код, справочник API и обновления.

## ytmusicapi-rs

Библиотека для работы с YouTube Music на Rust. Пакет Cargo: `ytmusic-client`. Импорт в Rust: `ytmusicapi`.

- [ytmusic-client 1.6.1](https://crates.io/crates/ytmusic-client/1.6.1)
- [Справочник 1.6.1](https://leuvex.github.io/ytmusicapi-rs/v/1.6.1/llms.txt)
- [Все методы и примеры](https://leuvex.github.io/ytmusicapi-rs/v/1.6.1/llms-full.txt)
- [Типы и поля](https://leuvex.github.io/ytmusicapi-rs/v/1.6.1/types.md)
- [Актуальная документация](https://leuvex.github.io/ytmusicapi-rs/llms.txt)
- [GitHub](https://github.com/Leuvex/ytmusicapi-rs)

## Link OS

Прошивка для роутера Netis MW5360. Только для ревизии V1. Не устанавливай на V2.

- [v0.3-LINK-0039](https://github.com/Leuvex/linkos-updates/releases/tag/v0.3-LINK-0039)
- [Выпуски и инструкции](https://github.com/Leuvex/linkos-updates/releases)

## Как выбрать версию библиотеки

Сверь номер в Cargo.lock. Для точной установки в Cargo.toml укажи:

```toml
[dependencies]
ytmusic-client = "=1.6.1"
```

При смене версии открой её справочник. Держи данные сессии в секрете и проверяй профиль перед изменениями аккаунта.

[Главная](https://leuvex.github.io/ru/) · [GitHub](https://github.com/Leuvex) · [Указатель](https://leuvex.github.io/ru/llms.txt)
