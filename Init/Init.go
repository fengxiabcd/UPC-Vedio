package Init

import (
	"database/sql"
	"fmt"
	_ "github.com/go-sql-driver/mysql"
)

var (
	password = "password"
	dbname   = "/dbname"
)
var (
	dsn     = "root:" + password + "@tcp(localhost:3306)" + dbname
	DB, err = sql.Open("mysql", dsn)
)

func Init() {
	if err != nil {
		panic(err)
	}
}
func GETUSER(sessionid string) (int, error) {
	var userid int
	//fmt.Println("sessionid:", sessionid) // 打印传入的 sessionid
	row, err := DB.Query("SELECT id FROM session_id WHERE sessionid=?", sessionid)
	if err != nil {
		return 0, err
	}
	if row == nil {
		return 0, fmt.Errorf("query returned nil")
	}
	defer row.Close()
	for row.Next() {
		err := row.Scan(&userid)
		if err != nil {
			return 0, err
		}
	}
	if err != nil {
		panic(err)
		return 0, err
	}
	return userid, nil
}
