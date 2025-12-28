package com.example.childapp.data;

import android.database.Cursor;
import androidx.annotation.NonNull;
import androidx.room.EntityInsertionAdapter;
import androidx.room.RoomDatabase;
import androidx.room.RoomSQLiteQuery;
import androidx.room.util.CursorUtil;
import androidx.room.util.DBUtil;
import androidx.room.util.StringUtil;
import androidx.sqlite.db.SupportSQLiteStatement;
import java.lang.Class;
import java.lang.Integer;
import java.lang.Override;
import java.lang.String;
import java.lang.StringBuilder;
import java.lang.SuppressWarnings;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@SuppressWarnings({"unchecked", "deprecation"})
public final class AppDao_Impl implements AppDao {
  private final RoomDatabase __db;

  private final EntityInsertionAdapter<LocationEntity> __insertionAdapterOfLocationEntity;

  private final EntityInsertionAdapter<AppUsageEntity> __insertionAdapterOfAppUsageEntity;

  public AppDao_Impl(@NonNull final RoomDatabase __db) {
    this.__db = __db;
    this.__insertionAdapterOfLocationEntity = new EntityInsertionAdapter<LocationEntity>(__db) {
      @Override
      @NonNull
      protected String createQuery() {
        return "INSERT OR ABORT INTO `locations` (`id`,`childId`,`latitude`,`longitude`,`timestamp`,`isSynced`) VALUES (nullif(?, 0),?,?,?,?,?)";
      }

      @Override
      protected void bind(@NonNull final SupportSQLiteStatement statement,
          final LocationEntity entity) {
        statement.bindLong(1, entity.id);
        if (entity.childId == null) {
          statement.bindNull(2);
        } else {
          statement.bindString(2, entity.childId);
        }
        statement.bindDouble(3, entity.latitude);
        statement.bindDouble(4, entity.longitude);
        statement.bindLong(5, entity.timestamp);
        final int _tmp = entity.isSynced ? 1 : 0;
        statement.bindLong(6, _tmp);
      }
    };
    this.__insertionAdapterOfAppUsageEntity = new EntityInsertionAdapter<AppUsageEntity>(__db) {
      @Override
      @NonNull
      protected String createQuery() {
        return "INSERT OR ABORT INTO `app_usage` (`id`,`childId`,`packageName`,`timestamp`,`duration`,`isBlocked`,`isSynced`) VALUES (nullif(?, 0),?,?,?,?,?,?)";
      }

      @Override
      protected void bind(@NonNull final SupportSQLiteStatement statement,
          final AppUsageEntity entity) {
        statement.bindLong(1, entity.id);
        if (entity.childId == null) {
          statement.bindNull(2);
        } else {
          statement.bindString(2, entity.childId);
        }
        if (entity.packageName == null) {
          statement.bindNull(3);
        } else {
          statement.bindString(3, entity.packageName);
        }
        statement.bindLong(4, entity.timestamp);
        statement.bindLong(5, entity.duration);
        final int _tmp = entity.isBlocked ? 1 : 0;
        statement.bindLong(6, _tmp);
        final int _tmp_1 = entity.isSynced ? 1 : 0;
        statement.bindLong(7, _tmp_1);
      }
    };
  }

  @Override
  public void insertLocation(final LocationEntity location) {
    __db.assertNotSuspendingTransaction();
    __db.beginTransaction();
    try {
      __insertionAdapterOfLocationEntity.insert(location);
      __db.setTransactionSuccessful();
    } finally {
      __db.endTransaction();
    }
  }

  @Override
  public void insertAppUsage(final AppUsageEntity appUsage) {
    __db.assertNotSuspendingTransaction();
    __db.beginTransaction();
    try {
      __insertionAdapterOfAppUsageEntity.insert(appUsage);
      __db.setTransactionSuccessful();
    } finally {
      __db.endTransaction();
    }
  }

  @Override
  public List<LocationEntity> getUnsyncedLocations(final String childId) {
    final String _sql = "SELECT * FROM locations WHERE isSynced = 0 AND childId = ?";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 1);
    int _argIndex = 1;
    if (childId == null) {
      _statement.bindNull(_argIndex);
    } else {
      _statement.bindString(_argIndex, childId);
    }
    __db.assertNotSuspendingTransaction();
    final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
    try {
      final int _cursorIndexOfId = CursorUtil.getColumnIndexOrThrow(_cursor, "id");
      final int _cursorIndexOfChildId = CursorUtil.getColumnIndexOrThrow(_cursor, "childId");
      final int _cursorIndexOfLatitude = CursorUtil.getColumnIndexOrThrow(_cursor, "latitude");
      final int _cursorIndexOfLongitude = CursorUtil.getColumnIndexOrThrow(_cursor, "longitude");
      final int _cursorIndexOfTimestamp = CursorUtil.getColumnIndexOrThrow(_cursor, "timestamp");
      final int _cursorIndexOfIsSynced = CursorUtil.getColumnIndexOrThrow(_cursor, "isSynced");
      final List<LocationEntity> _result = new ArrayList<LocationEntity>(_cursor.getCount());
      while (_cursor.moveToNext()) {
        final LocationEntity _item;
        final String _tmpChildId;
        if (_cursor.isNull(_cursorIndexOfChildId)) {
          _tmpChildId = null;
        } else {
          _tmpChildId = _cursor.getString(_cursorIndexOfChildId);
        }
        final double _tmpLatitude;
        _tmpLatitude = _cursor.getDouble(_cursorIndexOfLatitude);
        final double _tmpLongitude;
        _tmpLongitude = _cursor.getDouble(_cursorIndexOfLongitude);
        final long _tmpTimestamp;
        _tmpTimestamp = _cursor.getLong(_cursorIndexOfTimestamp);
        _item = new LocationEntity(_tmpChildId,_tmpLatitude,_tmpLongitude,_tmpTimestamp);
        _item.id = _cursor.getInt(_cursorIndexOfId);
        final int _tmp;
        _tmp = _cursor.getInt(_cursorIndexOfIsSynced);
        _item.isSynced = _tmp != 0;
        _result.add(_item);
      }
      return _result;
    } finally {
      _cursor.close();
      _statement.release();
    }
  }

  @Override
  public List<AppUsageEntity> getUnsyncedAppUsages(final String childId) {
    final String _sql = "SELECT * FROM app_usage WHERE isSynced = 0 AND childId = ?";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 1);
    int _argIndex = 1;
    if (childId == null) {
      _statement.bindNull(_argIndex);
    } else {
      _statement.bindString(_argIndex, childId);
    }
    __db.assertNotSuspendingTransaction();
    final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
    try {
      final int _cursorIndexOfId = CursorUtil.getColumnIndexOrThrow(_cursor, "id");
      final int _cursorIndexOfChildId = CursorUtil.getColumnIndexOrThrow(_cursor, "childId");
      final int _cursorIndexOfPackageName = CursorUtil.getColumnIndexOrThrow(_cursor, "packageName");
      final int _cursorIndexOfTimestamp = CursorUtil.getColumnIndexOrThrow(_cursor, "timestamp");
      final int _cursorIndexOfDuration = CursorUtil.getColumnIndexOrThrow(_cursor, "duration");
      final int _cursorIndexOfIsBlocked = CursorUtil.getColumnIndexOrThrow(_cursor, "isBlocked");
      final int _cursorIndexOfIsSynced = CursorUtil.getColumnIndexOrThrow(_cursor, "isSynced");
      final List<AppUsageEntity> _result = new ArrayList<AppUsageEntity>(_cursor.getCount());
      while (_cursor.moveToNext()) {
        final AppUsageEntity _item;
        final String _tmpChildId;
        if (_cursor.isNull(_cursorIndexOfChildId)) {
          _tmpChildId = null;
        } else {
          _tmpChildId = _cursor.getString(_cursorIndexOfChildId);
        }
        final String _tmpPackageName;
        if (_cursor.isNull(_cursorIndexOfPackageName)) {
          _tmpPackageName = null;
        } else {
          _tmpPackageName = _cursor.getString(_cursorIndexOfPackageName);
        }
        final long _tmpTimestamp;
        _tmpTimestamp = _cursor.getLong(_cursorIndexOfTimestamp);
        final boolean _tmpIsBlocked;
        final int _tmp;
        _tmp = _cursor.getInt(_cursorIndexOfIsBlocked);
        _tmpIsBlocked = _tmp != 0;
        _item = new AppUsageEntity(_tmpChildId,_tmpPackageName,_tmpTimestamp,_tmpIsBlocked);
        _item.id = _cursor.getInt(_cursorIndexOfId);
        _item.duration = _cursor.getLong(_cursorIndexOfDuration);
        final int _tmp_1;
        _tmp_1 = _cursor.getInt(_cursorIndexOfIsSynced);
        _item.isSynced = _tmp_1 != 0;
        _result.add(_item);
      }
      return _result;
    } finally {
      _cursor.close();
      _statement.release();
    }
  }

  @Override
  public List<LocationEntity> getAllLocations(final String childId) {
    final String _sql = "SELECT * FROM locations WHERE childId = ? ORDER BY timestamp DESC LIMIT 50";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 1);
    int _argIndex = 1;
    if (childId == null) {
      _statement.bindNull(_argIndex);
    } else {
      _statement.bindString(_argIndex, childId);
    }
    __db.assertNotSuspendingTransaction();
    final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
    try {
      final int _cursorIndexOfId = CursorUtil.getColumnIndexOrThrow(_cursor, "id");
      final int _cursorIndexOfChildId = CursorUtil.getColumnIndexOrThrow(_cursor, "childId");
      final int _cursorIndexOfLatitude = CursorUtil.getColumnIndexOrThrow(_cursor, "latitude");
      final int _cursorIndexOfLongitude = CursorUtil.getColumnIndexOrThrow(_cursor, "longitude");
      final int _cursorIndexOfTimestamp = CursorUtil.getColumnIndexOrThrow(_cursor, "timestamp");
      final int _cursorIndexOfIsSynced = CursorUtil.getColumnIndexOrThrow(_cursor, "isSynced");
      final List<LocationEntity> _result = new ArrayList<LocationEntity>(_cursor.getCount());
      while (_cursor.moveToNext()) {
        final LocationEntity _item;
        final String _tmpChildId;
        if (_cursor.isNull(_cursorIndexOfChildId)) {
          _tmpChildId = null;
        } else {
          _tmpChildId = _cursor.getString(_cursorIndexOfChildId);
        }
        final double _tmpLatitude;
        _tmpLatitude = _cursor.getDouble(_cursorIndexOfLatitude);
        final double _tmpLongitude;
        _tmpLongitude = _cursor.getDouble(_cursorIndexOfLongitude);
        final long _tmpTimestamp;
        _tmpTimestamp = _cursor.getLong(_cursorIndexOfTimestamp);
        _item = new LocationEntity(_tmpChildId,_tmpLatitude,_tmpLongitude,_tmpTimestamp);
        _item.id = _cursor.getInt(_cursorIndexOfId);
        final int _tmp;
        _tmp = _cursor.getInt(_cursorIndexOfIsSynced);
        _item.isSynced = _tmp != 0;
        _result.add(_item);
      }
      return _result;
    } finally {
      _cursor.close();
      _statement.release();
    }
  }

  @Override
  public List<AppUsageEntity> getAllAppUsages(final String childId) {
    final String _sql = "SELECT * FROM app_usage WHERE childId = ? ORDER BY timestamp DESC LIMIT 50";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 1);
    int _argIndex = 1;
    if (childId == null) {
      _statement.bindNull(_argIndex);
    } else {
      _statement.bindString(_argIndex, childId);
    }
    __db.assertNotSuspendingTransaction();
    final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
    try {
      final int _cursorIndexOfId = CursorUtil.getColumnIndexOrThrow(_cursor, "id");
      final int _cursorIndexOfChildId = CursorUtil.getColumnIndexOrThrow(_cursor, "childId");
      final int _cursorIndexOfPackageName = CursorUtil.getColumnIndexOrThrow(_cursor, "packageName");
      final int _cursorIndexOfTimestamp = CursorUtil.getColumnIndexOrThrow(_cursor, "timestamp");
      final int _cursorIndexOfDuration = CursorUtil.getColumnIndexOrThrow(_cursor, "duration");
      final int _cursorIndexOfIsBlocked = CursorUtil.getColumnIndexOrThrow(_cursor, "isBlocked");
      final int _cursorIndexOfIsSynced = CursorUtil.getColumnIndexOrThrow(_cursor, "isSynced");
      final List<AppUsageEntity> _result = new ArrayList<AppUsageEntity>(_cursor.getCount());
      while (_cursor.moveToNext()) {
        final AppUsageEntity _item;
        final String _tmpChildId;
        if (_cursor.isNull(_cursorIndexOfChildId)) {
          _tmpChildId = null;
        } else {
          _tmpChildId = _cursor.getString(_cursorIndexOfChildId);
        }
        final String _tmpPackageName;
        if (_cursor.isNull(_cursorIndexOfPackageName)) {
          _tmpPackageName = null;
        } else {
          _tmpPackageName = _cursor.getString(_cursorIndexOfPackageName);
        }
        final long _tmpTimestamp;
        _tmpTimestamp = _cursor.getLong(_cursorIndexOfTimestamp);
        final boolean _tmpIsBlocked;
        final int _tmp;
        _tmp = _cursor.getInt(_cursorIndexOfIsBlocked);
        _tmpIsBlocked = _tmp != 0;
        _item = new AppUsageEntity(_tmpChildId,_tmpPackageName,_tmpTimestamp,_tmpIsBlocked);
        _item.id = _cursor.getInt(_cursorIndexOfId);
        _item.duration = _cursor.getLong(_cursorIndexOfDuration);
        final int _tmp_1;
        _tmp_1 = _cursor.getInt(_cursorIndexOfIsSynced);
        _item.isSynced = _tmp_1 != 0;
        _result.add(_item);
      }
      return _result;
    } finally {
      _cursor.close();
      _statement.release();
    }
  }

  @Override
  public void markLocationsAsSynced(final List<Integer> ids) {
    __db.assertNotSuspendingTransaction();
    final StringBuilder _stringBuilder = StringUtil.newStringBuilder();
    _stringBuilder.append("UPDATE locations SET isSynced = 1 WHERE id IN (");
    final int _inputSize = ids == null ? 1 : ids.size();
    StringUtil.appendPlaceholders(_stringBuilder, _inputSize);
    _stringBuilder.append(")");
    final String _sql = _stringBuilder.toString();
    final SupportSQLiteStatement _stmt = __db.compileStatement(_sql);
    int _argIndex = 1;
    if (ids == null) {
      _stmt.bindNull(_argIndex);
    } else {
      for (Integer _item : ids) {
        if (_item == null) {
          _stmt.bindNull(_argIndex);
        } else {
          _stmt.bindLong(_argIndex, _item);
        }
        _argIndex++;
      }
    }
    __db.beginTransaction();
    try {
      _stmt.executeUpdateDelete();
      __db.setTransactionSuccessful();
    } finally {
      __db.endTransaction();
    }
  }

  @Override
  public void markAppUsagesAsSynced(final List<Integer> ids) {
    __db.assertNotSuspendingTransaction();
    final StringBuilder _stringBuilder = StringUtil.newStringBuilder();
    _stringBuilder.append("UPDATE app_usage SET isSynced = 1 WHERE id IN (");
    final int _inputSize = ids == null ? 1 : ids.size();
    StringUtil.appendPlaceholders(_stringBuilder, _inputSize);
    _stringBuilder.append(")");
    final String _sql = _stringBuilder.toString();
    final SupportSQLiteStatement _stmt = __db.compileStatement(_sql);
    int _argIndex = 1;
    if (ids == null) {
      _stmt.bindNull(_argIndex);
    } else {
      for (Integer _item : ids) {
        if (_item == null) {
          _stmt.bindNull(_argIndex);
        } else {
          _stmt.bindLong(_argIndex, _item);
        }
        _argIndex++;
      }
    }
    __db.beginTransaction();
    try {
      _stmt.executeUpdateDelete();
      __db.setTransactionSuccessful();
    } finally {
      __db.endTransaction();
    }
  }

  @NonNull
  public static List<Class<?>> getRequiredConverters() {
    return Collections.emptyList();
  }
}
