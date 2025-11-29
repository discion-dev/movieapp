import { Client, Databases, ID, Query, TablesDB } from "appwrite";

const DATATBASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;

const client = new Client()
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
  .setProject(PROJECT_ID);

const tablesDB = new TablesDB(client);

export const updateSearchCount = async (searchTerm, movie) => {
  console.log(movie);
  //   1. Use Appwrite SDK to check if the search term exists in the database.

  try {
    const metrics = await tablesDB.listRows({
      databaseId: DATATBASE_ID,
      tableId: "Metrics",
      queries: [Query.equal("searchTerm", searchTerm)],
    });

    if (metrics.rows.length > 0) {
      const doc = metrics.rows[0];

      await tablesDB.updateRow({
        databaseId: DATATBASE_ID,
        tableId: "Metrics",
        rowId: doc.$id,
        data: {
          count: doc.count + 1,
        },
      });
    } else {
      await tablesDB.createRow({
        databaseId: DATATBASE_ID,
        tableId: "Metrics",
        rowId: ID.unique(),
        data: {
          searchTerm: searchTerm,
          count: 1,
          movie_id: movie.id,
          poster_url: `http://image.tmdb.org/t/p/w500/${movie.poster_path}`,
        },
      });
    }
  } catch (error) {
    console.error("Error updating search count:", error);
  }
};

export const getTrendingMovies = async () => {
  try {
    const movies = await tablesDB.listRows({
      databaseId: DATATBASE_ID,
      tableId: "Metrics",
      queries: [Query.limit(5), Query.orderDesc("count")],
    });

    return movies.rows;
  } catch (error) {
    console.error("Error fetching trending movies:", error);
  }
};
